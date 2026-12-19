import { prisma } from './prisma';

export type RoomLifecycleState = 'CREATED' | 'ACTIVE' | 'EMPTY_PENDING_EXPIRY' | 'ENDED' | 'EXPIRED';

export const ROOM_LIFECYCLE_CONFIG = {
  UNUSED_ROOM_EXPIRY_MS: 15 * 60 * 1000, // 15 minutes if nobody enters
  EMPTY_ROOM_GRACE_MS: 60 * 1000, // 60 seconds after last participant leaves
};

interface TrackedRoom {
  roomId: string;
  hostId: string;
  state: RoomLifecycleState;
  createdAtMs: number;
  lastActiveAtMs: number;
  expiresAtMs: number | null;
  timer?: ReturnType<typeof setTimeout>;
}

const trackedRooms = new Map<string, TrackedRoom>();
const onRoomExpiredCallbacks: Array<(roomId: string, reason: 'expired' | 'ended') => void> = [];

export function onRoomLifecycleClosed(cb: (roomId: string, reason: 'expired' | 'ended') => void) {
  onRoomExpiredCallbacks.push(cb);
}

async function persistRoomStatus(roomId: string, status: 'active' | 'ended' | 'expired') {
  if (!process.env.DATABASE_URL) return;
  try {
    await prisma.room.update({
      where: { id: roomId },
      data: {
        status: status === 'active' ? 'active' : 'ended',
      },
    });
  } catch {
    // Ignore if room is in-memory only
  }
}

export function registerCreatedRoom(roomId: string, hostId: string) {
  const existing = trackedRooms.get(roomId);
  if (existing?.timer) clearTimeout(existing.timer);

  const now = Date.now();
  const expiresAtMs = now + ROOM_LIFECYCLE_CONFIG.UNUSED_ROOM_EXPIRY_MS;

  const entry: TrackedRoom = {
    roomId,
    hostId,
    state: 'CREATED',
    createdAtMs: now,
    lastActiveAtMs: now,
    expiresAtMs,
  };

  entry.timer = setTimeout(() => {
    const current = trackedRooms.get(roomId);
    if (current && current.state === 'CREATED') {
      expireRoomNow(roomId);
    }
  }, ROOM_LIFECYCLE_CONFIG.UNUSED_ROOM_EXPIRY_MS);

  trackedRooms.set(roomId, entry);
}

export function markRoomActive(roomId: string, hostId?: string) {
  let entry = trackedRooms.get(roomId);
  if (!entry) {
    entry = {
      roomId,
      hostId: hostId || '',
      state: 'ACTIVE',
      createdAtMs: Date.now(),
      lastActiveAtMs: Date.now(),
      expiresAtMs: null,
    };
    trackedRooms.set(roomId, entry);
    return;
  }

  if (entry.state === 'ENDED' || entry.state === 'EXPIRED') {
    return;
  }

  if (entry.timer) {
    clearTimeout(entry.timer);
    entry.timer = undefined;
  }
  entry.state = 'ACTIVE';
  entry.lastActiveAtMs = Date.now();
  entry.expiresAtMs = null;
  if (hostId && !entry.hostId) entry.hostId = hostId;
}

export function scheduleEmptyRoomExpiry(roomId: string, hasActiveParticipants: () => boolean) {
  const entry = trackedRooms.get(roomId);
  if (!entry || entry.state === 'ENDED' || entry.state === 'EXPIRED') return;

  if (entry.timer) clearTimeout(entry.timer);

  entry.state = 'EMPTY_PENDING_EXPIRY';
  entry.expiresAtMs = Date.now() + ROOM_LIFECYCLE_CONFIG.EMPTY_ROOM_GRACE_MS;

  entry.timer = setTimeout(() => {
    if (!hasActiveParticipants()) {
      expireRoomNow(roomId);
    } else {
      markRoomActive(roomId);
    }
  }, ROOM_LIFECYCLE_CONFIG.EMPTY_ROOM_GRACE_MS);
}

export async function expireRoomNow(roomId: string) {
  const entry = trackedRooms.get(roomId);
  if (entry?.timer) clearTimeout(entry.timer);

  if (entry) {
    entry.state = 'EXPIRED';
    entry.expiresAtMs = Date.now();
  }

  await persistRoomStatus(roomId, 'expired');
  for (const cb of onRoomExpiredCallbacks) {
    cb(roomId, 'expired');
  }
}

export async function endRoomNow(roomId: string) {
  const entry = trackedRooms.get(roomId);
  if (entry?.timer) clearTimeout(entry.timer);

  if (entry) {
    entry.state = 'ENDED';
    entry.expiresAtMs = Date.now();
  } else {
    trackedRooms.set(roomId, {
      roomId,
      hostId: '',
      state: 'ENDED',
      createdAtMs: Date.now(),
      lastActiveAtMs: Date.now(),
      expiresAtMs: Date.now(),
    });
  }

  await persistRoomStatus(roomId, 'ended');
  for (const cb of onRoomExpiredCallbacks) {
    cb(roomId, 'ended');
  }
}

export function checkRoomAvailability(
  roomId: string,
  dbStatus?: string,
  _dbCreatedAt?: Date,
  activeParticipantCount = 0
): { available: boolean; reason?: 'expired' | 'ended' } {
  if (dbStatus === 'ended') return { available: false, reason: 'ended' };
  if (dbStatus === 'expired') return { available: false, reason: 'expired' };

  const entry = trackedRooms.get(roomId);
  if (entry) {
    if (entry.state === 'ENDED') return { available: false, reason: 'ended' };
    if (entry.state === 'EXPIRED') return { available: false, reason: 'expired' };
    if (
      (entry.state === 'CREATED' || entry.state === 'EMPTY_PENDING_EXPIRY') &&
      entry.expiresAtMs &&
      Date.now() > entry.expiresAtMs &&
      activeParticipantCount === 0
    ) {
      expireRoomNow(roomId);
      return { available: false, reason: 'expired' };
    }
  }

  return { available: true };
}
