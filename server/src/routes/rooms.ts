import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import multer from 'multer';
import { prisma } from '../services/prisma';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { generateLiveKitToken } from '../services/livekit';
import {
  uploadToStorage,
  getStoragePublicUrl,
  getRoomMaxFileSize,
  sanitizeFilename,
} from '../services/storage';
import {
  registerCreatedRoom,
  checkRoomAvailability,
  endRoomNow,
} from '../services/room-lifecycle';

export const roomsRouter = Router();

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

interface InMemoryUploadedFile {
  id: string;
  boardId: string;
  uploadedBy: string;
  storagePath: string;
  fileType: 'image' | 'pdf_page' | 'doc_converted';
  originalFilename: string;
  sizeBytes: number;
  createdAt: string;
  url: string;
}
const inMemoryUploadedFiles = new Map<string, InMemoryUploadedFile[]>();

// In-memory room store fallback when DATABASE_URL is not yet configured
interface InMemoryRoom {
  id: string;
  name: string;
  hostId: string;
  hostName: string;
  inviteCode: string;
  status: 'active' | 'paused' | 'ended';
  createdAt: string;
  participants: Array<{
    id: string;
    userId?: string;
    displayName: string;
    isHost: boolean;
    joinedAt: string;
  }>;
}

const inMemoryRooms = new Map<string, InMemoryRoom>();

function generateInviteCode(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

/**
 * POST /api/rooms — Create room (authenticated host only)
 * Contract: creates room, generates shareable invite code, creates shared board.
 */
roomsRouter.post('/', requireAuth, async (req: Request, res: Response) => {
  const user = req.user!;
  const { name } = req.body;
  const roomName = (name && typeof name === 'string' && name.trim()) ? name.trim() : `${user.displayName}'s Room`;
  const inviteCode = generateInviteCode();

  if (process.env.DATABASE_URL) {
    try {
      const result = await prisma.$transaction(async (tx) => {
        // 1. Ensure host profile exists
        await tx.profile.upsert({
          where: { id: user.id },
          update: { displayName: user.displayName },
          create: { id: user.id, displayName: user.displayName },
        });

        // 2. Create room
        const room = await tx.room.create({
          data: {
            name: roomName,
            hostId: user.id,
            inviteCode,
            status: 'active',
          },
        });

        // 3. Create default shared whiteboard
        await tx.board.create({
          data: {
            roomId: room.id,
            isShared: true,
          },
        });

        // 4. Record host as first participant
        const participant = await tx.roomParticipant.create({
          data: {
            roomId: room.id,
            userId: user.id,
          },
        });

        return { room, participant };
      });

      registerCreatedRoom(result.room.id, result.room.hostId);

      return res.status(201).json({
        id: result.room.id,
        name: result.room.name,
        hostId: result.room.hostId,
        hostName: user.displayName,
        inviteCode: result.room.inviteCode,
        status: result.room.status,
        createdAt: result.room.createdAt.toISOString(),
      });
    } catch (err: any) {
      console.error('[Rooms API] Failed to create room in database:', err);
      return res.status(500).json({
        error: 'DatabaseError',
        message: err.message || 'Failed to create room in database',
      });
    }
  }

  // Fallback in-memory store
  const roomId = crypto.randomUUID();
  const newRoom: InMemoryRoom = {
    id: roomId,
    name: roomName,
    hostId: user.id,
    hostName: user.displayName,
    inviteCode,
    status: 'active',
    createdAt: new Date().toISOString(),
    participants: [
      {
        id: crypto.randomUUID(),
        userId: user.id,
        displayName: user.displayName,
        isHost: true,
        joinedAt: new Date().toISOString(),
      },
    ],
  };

  inMemoryRooms.set(roomId, newRoom);
  inMemoryRooms.set(inviteCode, newRoom);

  return res.status(201).json({
    id: newRoom.id,
    name: newRoom.name,
    hostId: newRoom.hostId,
    hostName: newRoom.hostName,
    inviteCode: newRoom.inviteCode,
    status: newRoom.status,
    createdAt: newRoom.createdAt,
    notice: 'Stored in-memory (DATABASE_URL not set)',
  });
});

/**
 * GET /api/rooms/:inviteCode — Resolve invite code → room info
 * Contract: Used by the join screen before the user is authenticated/connected.
 */
roomsRouter.get('/:inviteCode', async (req: Request, res: Response) => {
  const { inviteCode } = req.params;

  if (process.env.DATABASE_URL) {
    try {
      const room = await prisma.room.findUnique({
        where: { inviteCode },
        include: {
          host: {
            select: {
              id: true,
              displayName: true,
            },
          },
          _count: {
            select: {
              participants: {
                where: { leftAt: null },
              },
            },
          },
        },
      });

      if (!room) {
        return res.status(404).json({
          error: 'NotFound',
          message: 'Room not found or invite code invalid',
        });
      }

      const availability = checkRoomAvailability(room.id, room.status, room.createdAt, room._count.participants);
      if (!availability.available) {
        return res.status(410).json({
          error: availability.reason === 'ended' ? 'RoomEnded' : 'RoomExpired',
          message:
            availability.reason === 'ended'
              ? 'The host ended this session.'
              : 'This study session has expired.',
        });
      }

      return res.json({
        id: room.id,
        name: room.name,
        inviteCode: room.inviteCode,
        hostId: room.hostId,
        hostName: room.host.displayName,
        status: room.status,
        participantCount: room._count.participants,
        createdAt: room.createdAt.toISOString(),
      });
    } catch (err: any) {
      console.error('[Rooms API] Error querying room by invite code:', err);
    }
  }

  // Fallback in-memory check
  const memRoom = inMemoryRooms.get(inviteCode);
  if (!memRoom) {
    return res.status(404).json({
      error: 'NotFound',
      message: 'Room not found or session has ended',
    });
  }

  const memAvail = checkRoomAvailability(memRoom.id, memRoom.status, new Date(memRoom.createdAt));
  if (!memAvail.available) {
    return res.status(410).json({
      error: memAvail.reason === 'ended' ? 'RoomEnded' : 'RoomExpired',
      message:
        memAvail.reason === 'ended'
          ? 'The host ended this session.'
          : 'This study session has expired.',
    });
  }

  return res.json({
    id: memRoom.id,
    name: memRoom.name,
    inviteCode: memRoom.inviteCode,
    hostId: memRoom.hostId,
    hostName: memRoom.hostName,
    status: memRoom.status,
    participantCount: memRoom.participants.length,
    createdAt: memRoom.createdAt,
  });
});

/**
 * POST /api/rooms/:id/join — Join as guest or authenticated user
 * Contract: Guest joins require guestName without Supabase Auth; authenticated users send Bearer token.
 */
roomsRouter.post('/:id/join', optionalAuth, async (req: Request, res: Response) => {
  const { id: roomId } = req.params;
  const { guestName } = req.body;
  const user = req.user;

  // Validate join identity
  if (!user && (!guestName || typeof guestName !== 'string' || !guestName.trim())) {
    return res.status(400).json({
      error: 'BadRequest',
      message: 'Either authentication token or a valid guest name is required to join',
    });
  }

  const cleanGuestName = guestName?.trim();

  if (process.env.DATABASE_URL) {
    try {
      const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: { host: true },
      });

      if (!room) {
        return res.status(404).json({
          error: 'NotFound',
          message: 'Room not found',
        });
      }

      const availability = checkRoomAvailability(room.id, room.status, room.createdAt);
      if (!availability.available) {
        return res.status(410).json({
          error: availability.reason === 'ended' ? 'RoomEnded' : 'RoomExpired',
          message:
            availability.reason === 'ended'
              ? 'The host ended this session.'
              : 'This study session has expired.',
        });
      }

      const isHost = user ? room.hostId === user.id : false;
      const displayName = user ? user.displayName : cleanGuestName!;

      // Create participant record
      const participant = await prisma.roomParticipant.create({
        data: {
          roomId: room.id,
          userId: user ? user.id : null,
          guestName: user ? null : cleanGuestName,
        },
      });

      // Generate LiveKit token for this participant
      const livekit = await generateLiveKitToken({
        roomId: room.id,
        participantId: participant.id,
        displayName,
        userId: user?.id,
        isHost,
      });

      return res.json({
        participantId: participant.id,
        roomId: room.id,
        roomName: room.name,
        isHost,
        user: user
          ? {
              id: user.id,
              displayName: user.displayName,
              email: user.email,
            }
          : undefined,
        guest: !user
          ? {
              name: cleanGuestName,
            }
          : undefined,
        livekitToken: livekit.token,
        livekitUrl: livekit.serverUrl,
        isLiveKitConfigured: livekit.isConfigured,
        joinedAt: participant.joinedAt.toISOString(),
      });
    } catch (err: any) {
      console.error('[Rooms API] Failed to join room in database:', err);
      return res.status(500).json({
        error: 'DatabaseError',
        message: err.message || 'Failed to record participant join',
      });
    }
  }

  // Fallback in-memory join
  const memRoom = inMemoryRooms.get(roomId);
  if (!memRoom || memRoom.status === 'ended') {
    return res.status(404).json({
      error: 'NotFound',
      message: 'Room not found or has ended',
    });
  }

  const isHost = user ? memRoom.hostId === user.id : false;
  const displayName = user ? user.displayName : cleanGuestName!;
  const participantId = crypto.randomUUID();

  memRoom.participants.push({
    id: participantId,
    userId: user?.id,
    displayName,
    isHost,
    joinedAt: new Date().toISOString(),
  });

  const livekit = await generateLiveKitToken({
    roomId: memRoom.id,
    participantId,
    displayName,
    userId: user?.id,
    isHost,
  });

  return res.json({
    participantId,
    roomId: memRoom.id,
    roomName: memRoom.name,
    isHost,
    user: user
      ? {
          id: user.id,
          displayName: user.displayName,
          email: user.email,
        }
      : undefined,
    guest: !user
      ? {
          name: cleanGuestName,
        }
      : undefined,
    livekitToken: livekit.token,
    livekitUrl: livekit.serverUrl,
    isLiveKitConfigured: livekit.isConfigured,
    joinedAt: new Date().toISOString(),
  });
});

/**
 * POST /api/rooms/:id/token & POST /api/rooms/:id/livekit-token
 * Fetch or refresh a scoped LiveKit access token for an active participant.
 */
const handleGetLiveKitToken = async (req: Request, res: Response) => {
  const { id: roomId } = req.params;
  const { participantId, displayName: customDisplayName } = req.body;
  const user = req.user;

  const targetParticipantId = participantId || user?.id || crypto.randomUUID();
  const displayName = user?.displayName || customDisplayName || 'Participant';

  let isHost = false;
  if (process.env.DATABASE_URL) {
    try {
      const room = await prisma.room.findUnique({ where: { id: roomId } });
      if (room) {
        isHost = user ? room.hostId === user.id : false;
      }
    } catch {
      // ignore
    }
  } else {
    const memRoom = inMemoryRooms.get(roomId);
    if (memRoom && user) {
      isHost = memRoom.hostId === user.id;
    }
  }

  try {
    const livekit = await generateLiveKitToken({
      roomId,
      participantId: targetParticipantId,
      displayName,
      userId: user?.id,
      isHost,
    });

    return res.json({
      roomId,
      participantId: targetParticipantId,
      token: livekit.token,
      serverUrl: livekit.serverUrl,
      isConfigured: livekit.isConfigured,
    });
  } catch (err: any) {
    console.error('[Rooms API] Failed to generate LiveKit token:', err);
    return res.status(500).json({
      error: 'TokenGenerationFailed',
      message: err.message || 'Failed to generate LiveKit token',
    });
  }
};

roomsRouter.post('/:id/token', optionalAuth, handleGetLiveKitToken);
roomsRouter.post('/:id/livekit-token', optionalAuth, handleGetLiveKitToken);

/**
 * GET /api/rooms/:id/boards — Fetch room boards (shared + user's forked boards)
 */
roomsRouter.get('/:id/boards', optionalAuth, async (req: Request, res: Response) => {
  const { id: roomId } = req.params;
  const user = req.user;

  if (process.env.DATABASE_URL) {
    try {
      const boards = await prisma.board.findMany({
        where: {
          roomId,
          OR: [
            { isShared: true },
            ...(user ? [{ ownerId: user.id }] : []),
          ],
        },
        orderBy: { createdAt: 'asc' },
      });

      return res.json({
        roomId,
        boards,
      });
    } catch (err: any) {
      console.error('[Rooms API] Failed to fetch boards:', err);
      return res.status(500).json({
        error: 'DatabaseError',
        message: 'Failed to fetch boards',
      });
    }
  }

  // In-memory fallback
  return res.json({
    roomId,
    boards: [
      {
        id: `board-shared-${roomId}`,
        roomId,
        isShared: true,
        forkedFromBoardId: null,
        ownerId: null,
        createdAt: new Date().toISOString(),
      },
    ],
  });
});

/**
 * POST /api/rooms/:id/boards/fork — Fork shared board into a personal copy
 */
roomsRouter.post('/:id/boards/fork', optionalAuth, async (req: Request, res: Response) => {
  const { id: roomId } = req.params;
  const user = req.user;
  const { fromBoardId } = req.body;

  if (process.env.DATABASE_URL) {
    try {
      // Find source board (defaults to shared board if not specified)
      const sourceBoard = await prisma.board.findFirst({
        where: {
          roomId,
          ...(fromBoardId ? { id: fromBoardId } : { isShared: true }),
        },
      });

      const forkedBoard = await prisma.board.create({
        data: {
          roomId,
          isShared: false,
          forkedFromBoardId: sourceBoard?.id || null,
          ownerId: user ? user.id : null,
        },
      });

      return res.status(201).json({
        board: forkedBoard,
        message: 'Board forked successfully',
      });
    } catch (err: any) {
      console.error('[Rooms API] Failed to fork board:', err);
      return res.status(500).json({
        error: 'DatabaseError',
        message: 'Failed to fork board',
      });
    }
  }

  // In-memory fallback
  const forkedId = `board-forked-${crypto.randomUUID()}`;
  return res.status(201).json({
    board: {
      id: forkedId,
      roomId,
      isShared: false,
      forkedFromBoardId: fromBoardId || `board-shared-${roomId}`,
      ownerId: user ? user.id : null,
      createdAt: new Date().toISOString(),
    },
    message: 'Board forked successfully (in-memory mode)',
  });
});

/**
 * POST /api/rooms/:id/files — Multipart upload
 * Server validates size against current entitlement before accepting (10MB free tier cap),
 * then uploads to Supabase Storage using service role key and creates DB record.
 */
roomsRouter.post('/:id/files', optionalAuth, (req: Request, res: Response) => {
  multerUpload.single('file')(req, res, async (err: any) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
          error: 'PayloadTooLarge',
          message: 'File size exceeds maximum allowed upload limit (10MB on free tier)',
        });
      }
      return res.status(400).json({
        error: 'UploadError',
        message: err.message || 'File upload parsing failed',
      });
    }

    const { id: roomId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        error: 'BadRequest',
        message: 'No file provided in multipart body under field "file"',
      });
    }

    // 1. Enforce file size against entitlement (10MB free tier cap server-side)
    const { maxSizeBytes, isPremium } = await getRoomMaxFileSize(roomId);
    if (file.size > maxSizeBytes) {
      return res.status(413).json({
        error: 'PayloadTooLarge',
        message: `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds ${
          isPremium ? '50MB' : '10MB'
        } limit. ${!isPremium ? 'Upgrade host plan for higher limits.' : ''}`,
        limitBytes: maxSizeBytes,
      });
    }

    const requestedBoardId = req.body?.boardId;
    const rawFileType = req.body?.fileType;
    let fileType: 'image' | 'pdf_page' | 'doc_converted' = 'image';
    if (rawFileType === 'pdf_page') {
      fileType = 'pdf_page';
    } else if (rawFileType === 'doc_converted') {
      fileType = 'doc_converted';
    } else if (file.mimetype.includes('pdf')) {
      fileType = 'pdf_page';
    }

    const cleanFilename = sanitizeFilename(file.originalname);
    const fileId = crypto.randomUUID();
    const storagePath = `rooms/${roomId}/${fileId}-${cleanFilename}`;

    try {
      // 2. Upload to Supabase Storage via service role key
      const { publicUrl } = await uploadToStorage(
        storagePath,
        file.buffer,
        file.mimetype || 'image/png',
        cleanFilename
      );

      // 3. Save to database if configured
      if (process.env.DATABASE_URL) {
        const room = await prisma.room.findUnique({
          where: { id: roomId },
          include: { boards: true },
        });

        if (!room) {
          return res.status(404).json({
            error: 'NotFound',
            message: 'Room not found',
          });
        }

        // Determine target board (requested board or room's shared board)
        let targetBoardId = requestedBoardId;
        if (!targetBoardId) {
          const sharedBoard = room.boards.find((b) => b.isShared) || room.boards[0];
          targetBoardId = sharedBoard ? sharedBoard.id : null;
        }

        if (!targetBoardId) {
          const newBoard = await prisma.board.create({
            data: { roomId: room.id, isShared: true },
          });
          targetBoardId = newBoard.id;
        }

        // Determine uploader profile (user or fallback to room host)
        const uploaderId = req.user?.id || room.hostId;

        const uploadedRecord = await prisma.uploadedFile.create({
          data: {
            id: fileId,
            boardId: targetBoardId,
            uploadedBy: uploaderId,
            storagePath,
            fileType,
            originalFilename: file.originalname,
            sizeBytes: file.size,
          },
          include: {
            uploader: {
              select: { id: true, displayName: true },
            },
          },
        });

        return res.status(201).json({
          file: {
            id: uploadedRecord.id,
            boardId: uploadedRecord.boardId,
            uploadedBy: uploadedRecord.uploadedBy,
            storagePath: uploadedRecord.storagePath,
            fileType: uploadedRecord.fileType,
            originalFilename: uploadedRecord.originalFilename,
            sizeBytes: uploadedRecord.sizeBytes,
            createdAt: uploadedRecord.createdAt.toISOString(),
            uploaderName: uploadedRecord.uploader.displayName,
          },
          url: publicUrl,
          message: 'File uploaded successfully',
        });
      }

      // In-memory fallback
      const inMemoryFile: InMemoryUploadedFile = {
        id: fileId,
        boardId: requestedBoardId || `board-shared-${roomId}`,
        uploadedBy: req.user?.id || 'guest-uploader',
        storagePath,
        fileType,
        originalFilename: file.originalname,
        sizeBytes: file.size,
        createdAt: new Date().toISOString(),
        url: publicUrl,
      };

      const existing = inMemoryUploadedFiles.get(roomId) || [];
      existing.push(inMemoryFile);
      inMemoryUploadedFiles.set(roomId, existing);

      return res.status(201).json({
        file: inMemoryFile,
        url: publicUrl,
        message: 'File uploaded successfully (in-memory mode)',
      });
    } catch (uploadErr: any) {
      console.error('[Rooms API] Failed to upload file:', uploadErr);
      return res.status(500).json({
        error: 'UploadFailed',
        message: uploadErr?.message || 'Failed to process file upload',
      });
    }
  });
});

/**
 * GET /api/rooms/:id/files — List files uploaded to room's board(s)
 */
roomsRouter.get('/:id/files', optionalAuth, async (req: Request, res: Response) => {
  const { id: roomId } = req.params;

  if (process.env.DATABASE_URL) {
    try {
      const files = await prisma.uploadedFile.findMany({
        where: {
          board: { roomId },
        },
        include: {
          uploader: {
            select: { id: true, displayName: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const formatted = files.map((f) => ({
        id: f.id,
        boardId: f.boardId,
        uploadedBy: f.uploadedBy,
        uploaderName: f.uploader?.displayName || 'Unknown',
        storagePath: f.storagePath,
        fileType: f.fileType,
        originalFilename: f.originalFilename,
        sizeBytes: f.sizeBytes,
        createdAt: f.createdAt.toISOString(),
        url: getStoragePublicUrl(f.storagePath),
      }));

      return res.json({
        roomId,
        files: formatted,
      });
    } catch (err: any) {
      console.error('[Rooms API] Failed to fetch room files:', err);
      return res.status(500).json({
        error: 'DatabaseError',
        message: 'Failed to fetch uploaded files',
      });
    }
  }

  const memFiles = inMemoryUploadedFiles.get(roomId) || [];
  return res.json({
    roomId,
    files: memFiles,
  });
});

/**
 * POST /api/rooms/:id/end — Host ends the room immediately for everyone
 */
roomsRouter.post('/:id/end', requireAuth, async (req: Request, res: Response) => {
  const { id: roomId } = req.params;
  const user = req.user!;

  if (process.env.DATABASE_URL) {
    try {
      const room = await prisma.room.findUnique({ where: { id: roomId } });
      if (!room) {
        return res.status(404).json({ error: 'NotFound', message: 'Room not found' });
      }
      if (room.hostId !== user.id) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Only the room host can end this session for everyone.',
        });
      }
      await endRoomNow(roomId);
      return res.json({ status: 'ended', roomId });
    } catch (err: any) {
      console.error('[Rooms API] Failed to end room:', err);
      return res.status(500).json({ error: 'DatabaseError', message: 'Failed to end room' });
    }
  }

  const memRoom = Array.from(inMemoryRooms.values()).find((r) => r.id === roomId);
  if (!memRoom) {
    return res.status(404).json({ error: 'NotFound', message: 'Room not found' });
  }
  if (memRoom.hostId !== user.id) {
    return res.status(403).json({ error: 'Forbidden', message: 'Only the room host can end this session.' });
  }
  memRoom.status = 'ended';
  await endRoomNow(roomId);
  return res.json({ status: 'ended', roomId });
});


