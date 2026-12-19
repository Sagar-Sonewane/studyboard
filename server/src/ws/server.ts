import { WebSocketServer, WebSocket } from 'ws';
import crypto from 'crypto';
import { prisma } from '../services/prisma';
import {
  markRoomActive,
  scheduleEmptyRoomExpiry,
  checkRoomAvailability,
  onRoomLifecycleClosed,
} from '../services/room-lifecycle';

export interface WSMessage<T = any> {
  type: string;
  payload?: T;
  timestamp?: string;
}

export interface ParticipantState {
  participantId: string;
  roomId: string;
  userId?: string | null;
  guestName?: string | null;
  displayName: string;
  isHost: boolean;
  canDraw: boolean;
  color: string;
  muted: boolean;
  speaking: boolean;
  joinedAt: string;
}

const USER_COLORS = [
  '#4f46e5', // indigo
  '#059669', // emerald
  '#d97706', // amber
  '#dc2626', // rose/red
  '#7c3aed', // violet
  '#db2777', // pink
  '#0284c7', // sky
  '#ea580c', // orange
  '#0d9488', // teal
  '#65a30d', // lime
];

function getAssignedColor(existingParticipants: ParticipantState[]): string {
  const usedColors = new Set(existingParticipants.map((p) => p.color));
  for (const color of USER_COLORS) {
    if (!usedColors.has(color)) {
      return color;
    }
  }
  return USER_COLORS[existingParticipants.length % USER_COLORS.length];
}

// Map<roomId, Map<WebSocket, ParticipantState>>
const roomConnections = new Map<string, Map<WebSocket, ParticipantState>>();

// Map<WebSocket, { roomId: string; participantId: string }>()
const socketMetadata = new Map<WebSocket, { roomId: string; participantId: string }>();

// Authoritative pending draw permission requests per room
export interface ServerDrawRequest {
  requestId: string;
  roomId: string;
  participantId: string;
  displayName: string;
  timestamp: string;
  state: 'pending';
}
const roomPendingRequests = new Map<string, Map<string, ServerDrawRequest>>();

// Close all active WS clients when a room ends or expires
onRoomLifecycleClosed((roomId, reason) => {
  const roomSockets = roomConnections.get(roomId);
  if (roomSockets) {
    const msg = JSON.stringify({
      type: reason === 'ended' ? 'room:ended' : 'room:expired',
      payload: {
        roomId,
        reason,
        message:
          reason === 'ended'
            ? 'The host ended this session.'
            : 'This study session has expired.',
      },
      timestamp: new Date().toISOString(),
    });
    for (const [sock] of roomSockets.entries()) {
      socketMetadata.delete(sock);
      if (sock.readyState === WebSocket.OPEN) {
        try {
          sock.send(msg);
          sock.close(4001, reason);
        } catch {
          // ignore
        }
      }
    }
    roomConnections.delete(roomId);
  }
  roomPendingRequests.delete(roomId);
});

function broadcastToRoom(roomId: string, message: WSMessage, excludeWs?: WebSocket) {
  const roomSockets = roomConnections.get(roomId);
  if (!roomSockets) return;

  const raw = JSON.stringify({
    ...message,
    timestamp: message.timestamp || new Date().toISOString(),
  });

  for (const [socket, _state] of roomSockets.entries()) {
    if (socket !== excludeWs && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(raw);
      } catch (err) {
        console.error(`[WS] Failed to send to socket in room ${roomId}:`, err);
      }
    }
  }
}

function sendToParticipant(roomId: string, participantId: string, message: WSMessage) {
  const roomSockets = roomConnections.get(roomId);
  if (!roomSockets) return;

  const raw = JSON.stringify({
    ...message,
    timestamp: message.timestamp || new Date().toISOString(),
  });

  for (const [socket, state] of roomSockets.entries()) {
    if (state.participantId === participantId && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(raw);
      } catch (err) {
        console.error(`[WS] Failed to send to participant ${participantId}:`, err);
      }
    }
  }
}

function sendToHosts(roomId: string, message: WSMessage) {
  const roomSockets = roomConnections.get(roomId);
  if (!roomSockets) return;

  const raw = JSON.stringify({
    ...message,
    timestamp: message.timestamp || new Date().toISOString(),
  });

  for (const [socket, state] of roomSockets.entries()) {
    if (state.isHost && socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(raw);
      } catch (err) {
        console.error(`[WS] Failed to send to host:`, err);
      }
    }
  }
}

function handleSocketLeave(ws: WebSocket) {
  const meta = socketMetadata.get(ws);
  if (!meta) return;

  const { roomId, participantId } = meta;
  socketMetadata.delete(ws);

  const roomSockets = roomConnections.get(roomId);
  if (!roomSockets) return;

  const leavingParticipant = roomSockets.get(ws);
  roomSockets.delete(ws);

  // Check if another newer socket exists for the same participantId (idempotent reconnect)
  const stillConnectedElsewhere = Array.from(roomSockets.values()).some(
    (p) => p.participantId === participantId
  );

  if (roomSockets.size === 0) {
    roomConnections.delete(roomId);
    scheduleEmptyRoomExpiry(roomId, () => (roomConnections.get(roomId)?.size ?? 0) > 0);
  }

  if (leavingParticipant && !stillConnectedElsewhere) {
    // Clean up obsolete pending draw requests for the departed participant
    roomPendingRequests.get(roomId)?.delete(participantId);

    console.log(`[WS] Participant ${leavingParticipant.displayName} left room ${roomId}`);
    broadcastToRoom(roomId, {
      type: 'presence:leave',
      payload: {
        participantId,
        userId: leavingParticipant.userId,
        guestName: leavingParticipant.guestName,
        displayName: leavingParticipant.displayName,
        participantCount: roomSockets.size,
      },
    });
  }
}

export function setupPresenceWebSocketServer(): WebSocketServer {
  const wss = new WebSocketServer({ noServer: true });

  // Keep-alive heartbeat interval every 30s to keep cloud reverse proxies from dropping idle sockets
  const interval = setInterval(() => {
    wss.clients.forEach((client: any) => {
      if (client.isAlive === false) {
        console.log('[Presence WS] Client failed ping-pong keep-alive check; terminating socket');
        return client.terminate();
      }
      client.isAlive = false;
      client.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  wss.on('connection', (ws: WebSocket, req) => {
    (ws as any).isAlive = true;
    ws.on('pong', () => {
      (ws as any).isAlive = true;
    });

    const ip = req.socket.remoteAddress;
    console.log(`[WS Presence] Client connected from ${ip}`);

    // Send initial welcome & connection diagnostic
    const welcomeMsg: WSMessage = {
      type: 'connection:established',
      payload: {
        message: 'Connected to StudySync Realtime WebSocket Server',
        serverTime: new Date().toISOString(),
        clientsCount: wss.clients.size,
      },
    };
    ws.send(JSON.stringify(welcomeMsg));

    ws.on('message', async (rawMessage: string) => {
      try {
        const data: WSMessage = JSON.parse(rawMessage.toString());

        switch (data.type) {
          case 'ping': {
            ws.send(
              JSON.stringify({
                type: 'pong',
                payload: {
                  clientTimestamp: data.payload?.timestamp,
                  serverTimestamp: new Date().toISOString(),
                },
              })
            );
            break;
          }

          case 'room:join': {
            const {
              roomId,
              participantId = crypto.randomUUID(),
              userId = null,
              guestName = null,
              displayName = 'Participant',
              isHost: clientIsHost = false,
              muted = false,
              speaking = false,
            } = data.payload || {};

            if (!roomId) {
              ws.send(
                JSON.stringify({
                  type: 'error',
                  payload: { message: 'roomId is required to join a room' },
                })
              );
              return;
            }

            // Validate room lifecycle & authoritative host identity
            let authoritativeIsHost = Boolean(clientIsHost);
            if (process.env.DATABASE_URL) {
              try {
                const dbRoom = await prisma.room.findUnique({
                  where: { id: roomId },
                  select: { id: true, hostId: true, status: true, createdAt: true },
                });
                if (!dbRoom) {
                  ws.send(
                    JSON.stringify({
                      type: 'room:expired',
                      payload: { roomId, message: 'Room not found.' },
                    })
                  );
                  return;
                }
                const avail = checkRoomAvailability(dbRoom.id, dbRoom.status, dbRoom.createdAt);
                if (!avail.available) {
                  ws.send(
                    JSON.stringify({
                      type: avail.reason === 'ended' ? 'room:ended' : 'room:expired',
                      payload: {
                        roomId,
                        message:
                          avail.reason === 'ended'
                            ? 'The host ended this session.'
                            : 'This study session has expired.',
                      },
                    })
                  );
                  return;
                }
                authoritativeIsHost = Boolean(userId && dbRoom.hostId === userId);
              } catch (err) {
                console.error('[WS] Error validating room on join:', err);
              }
            } else {
              const avail = checkRoomAvailability(roomId);
              if (!avail.available) {
                ws.send(
                  JSON.stringify({
                    type: avail.reason === 'ended' ? 'room:ended' : 'room:expired',
                    payload: { roomId },
                  })
                );
                return;
              }
            }

            // Remove this socket from any previous room
            handleSocketLeave(ws);

            if (!roomConnections.has(roomId)) {
              roomConnections.set(roomId, new Map());
            }
            const roomSockets = roomConnections.get(roomId)!;

            // Idempotently replace any previous stale socket for the same participantId
            let preservedCanDraw = authoritativeIsHost;
            let preservedColor: string | null = null;
            for (const [oldSock, oldState] of roomSockets.entries()) {
              if (oldState.participantId === participantId && oldSock !== ws) {
                preservedCanDraw = oldState.canDraw || authoritativeIsHost;
                preservedColor = oldState.color;
                socketMetadata.delete(oldSock);
                roomSockets.delete(oldSock);
                try {
                  oldSock.close(4000, 'Replaced by newer connection');
                } catch {
                  // ignore
                }
              }
            }

            const existing = Array.from(roomSockets.values());
            const assignedColor = preservedColor || getAssignedColor(existing);

            const participantState: ParticipantState = {
              participantId,
              roomId,
              userId,
              guestName,
              displayName,
              isHost: authoritativeIsHost,
              canDraw: preservedCanDraw,
              color: assignedColor,
              muted: Boolean(muted),
              speaking: Boolean(speaking),
              joinedAt: new Date().toISOString(),
            };

            // Register room socket & mark room active
            roomSockets.set(ws, participantState);
            socketMetadata.set(ws, { roomId, participantId });
            markRoomActive(roomId);

            // Include pending draw requests for host & own pending status for requester
            const pendingList = Array.from(roomPendingRequests.get(roomId)?.values() || []);
            const myPending = roomPendingRequests.get(roomId)?.has(participantId) || false;

            // 1. Send authoritative roster (presence:sync) to the joining client
            const allParticipants = Array.from(roomSockets.values());
            ws.send(
              JSON.stringify({
                type: 'presence:sync',
                payload: {
                  roomId,
                  participants: allParticipants,
                  myParticipantId: participantId,
                  myColor: assignedColor,
                  canDraw: participantState.canDraw,
                  isHost: authoritativeIsHost,
                  myPendingDrawRequest: myPending,
                  pendingDrawRequests: authoritativeIsHost ? pendingList : [],
                },
              })
            );

            // 2. Broadcast presence:join to everyone else in the room
            broadcastToRoom(
              roomId,
              {
                type: 'presence:join',
                payload: {
                  ...participantState,
                  participantCount: roomSockets.size,
                },
              },
              ws
            );
            break;
          }

          case 'room:leave': {
            handleSocketLeave(ws);
            break;
          }

          case 'presence:mic_status': {
            const meta = socketMetadata.get(ws);
            if (!meta) return;

            const roomSockets = roomConnections.get(meta.roomId);
            const participant = roomSockets?.get(ws);
            if (participant) {
              participant.muted = Boolean(data.payload?.muted);
              broadcastToRoom(meta.roomId, {
                type: 'presence:mic_status',
                payload: {
                  participantId: meta.participantId,
                  userId: participant.userId,
                  muted: participant.muted,
                },
              });
            }
            break;
          }

          case 'presence:speaking': {
            const meta = socketMetadata.get(ws);
            if (!meta) return;

            const roomSockets = roomConnections.get(meta.roomId);
            const participant = roomSockets?.get(ws);
            if (participant) {
              participant.speaking = Boolean(data.payload?.speaking);
              broadcastToRoom(meta.roomId, {
                type: 'presence:speaking',
                payload: {
                  participantId: meta.participantId,
                  userId: participant.userId,
                  speaking: participant.speaking,
                },
              });
            }
            break;
          }

          case 'board:draw_permission_requested': {
            const meta = socketMetadata.get(ws);
            if (!meta) return;

            const roomSockets = roomConnections.get(meta.roomId);
            const participant = roomSockets?.get(ws);
            if (!participant) return;

            const requesterId = meta.participantId;
            const requesterName = participant.displayName || 'Participant';

            if (!roomPendingRequests.has(meta.roomId)) {
              roomPendingRequests.set(meta.roomId, new Map());
            }
            const pendingMap = roomPendingRequests.get(meta.roomId)!;

            const requestRecord: ServerDrawRequest = pendingMap.get(requesterId) || {
              requestId: crypto.randomUUID(),
              roomId: meta.roomId,
              participantId: requesterId,
              displayName: requesterName,
              timestamp: new Date().toISOString(),
              state: 'pending',
            };
            pendingMap.set(requesterId, requestRecord);

            // Send immediate acknowledgement back to requester
            ws.send(
              JSON.stringify({
                type: 'board:draw_permission_ack',
                payload: requestRecord,
              })
            );

            // Forward request to all hosts in the room
            sendToHosts(meta.roomId, {
              type: 'board:draw_permission_requested',
              payload: requestRecord,
            });
            break;
          }

          case 'board:draw_permission_granted': {
            const meta = socketMetadata.get(ws);
            if (!meta) return;

            const roomSockets = roomConnections.get(meta.roomId);
            const actor = roomSockets?.get(ws);
            if (!actor?.isHost) return; // Authoritative host check

            const targetId = data.payload?.participantId;
            if (!targetId || !roomSockets) return;

            roomPendingRequests.get(meta.roomId)?.delete(targetId);

            let targetName = 'Participant';
            for (const p of roomSockets.values()) {
              if (p.participantId === targetId) {
                p.canDraw = true;
                targetName = p.displayName;
                break;
              }
            }

            broadcastToRoom(meta.roomId, {
              type: 'board:draw_permission_granted',
              payload: {
                participantId: targetId,
                displayName: targetName,
              },
            });
            break;
          }

          case 'board:draw_permission_denied': {
            const meta = socketMetadata.get(ws);
            if (!meta) return;

            const roomSockets = roomConnections.get(meta.roomId);
            const actor = roomSockets?.get(ws);
            if (!actor?.isHost) return; // Authoritative host check

            const targetId = data.payload?.participantId;
            if (!targetId) return;

            roomPendingRequests.get(meta.roomId)?.delete(targetId);

            sendToParticipant(meta.roomId, targetId, {
              type: 'board:draw_permission_denied',
              payload: {
                participantId: targetId,
              },
            });
            break;
          }

          case 'board:draw_permission_revoked': {
            const meta = socketMetadata.get(ws);
            if (!meta) return;

            const roomSockets = roomConnections.get(meta.roomId);
            const actor = roomSockets?.get(ws);
            if (!actor?.isHost) return; // Authoritative host check

            const targetId = data.payload?.participantId;
            if (!targetId || !roomSockets) return;

            let targetName = 'Participant';
            for (const p of roomSockets.values()) {
              if (p.participantId === targetId) {
                p.canDraw = false;
                targetName = p.displayName;
                break;
              }
            }

            broadcastToRoom(meta.roomId, {
              type: 'board:draw_permission_revoked',
              payload: {
                participantId: targetId,
                displayName: targetName,
              },
            });
            break;
          }

          default: {
            ws.send(
              JSON.stringify({
                type: 'ack',
                payload: { receivedType: data.type },
              })
            );
            break;
          }
        }
      } catch (err) {
        console.error('[WS] Error processing message:', err);
      }
    });

    ws.on('close', () => {
      handleSocketLeave(ws);
      console.log(`[WS] Client disconnected`);
    });

    ws.on('error', (error) => {
      console.error('[WS] Socket error:', error);
      handleSocketLeave(ws);
    });
  });

  return wss;
}

export const setupWebSocketServer = setupPresenceWebSocketServer;
