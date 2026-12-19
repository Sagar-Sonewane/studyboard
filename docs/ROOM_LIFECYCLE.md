# StudyBoard — Room Lifecycle & Expiration

## Lifecycle States

Managed centrally in `server/src/services/room-lifecycle.ts`:

- `CREATED`: Room created via `POST /api/rooms`, awaiting first participant entry.
- `ACTIVE`: At least one participant is connected via `/ws`.
- `EMPTY_PENDING_EXPIRY`: Last active participant disconnected; 60-second grace timer started.
- `ENDED`: Explicitly ended by the host via `POST /api/rooms/:id/end`.
- `EXPIRED`: Unused room exceeded 15-minute creation window, or empty room exceeded 60-second grace period.

## Default Configuration

Defined in `ROOM_LIFECYCLE_CONFIG` (`server/src/services/room-lifecycle.ts`):
- `UNUSED_ROOM_EXPIRY_MS`: `15 * 60 * 1000` (15 minutes)
- `EMPTY_ROOM_GRACE_MS`: `60 * 1000` (60 seconds)

## Server & Persistence Behaviour

- When a room transitions to `ENDED` or `EXPIRED`, `persistRoomStatus` updates Prisma `Room.status` to `'ended'` (when `DATABASE_URL` is configured).
- Every `GET /api/rooms/:inviteCode` and `POST /api/rooms/:id/join` checks `checkRoomAvailability(...)`, returning HTTP `410` with `error: 'RoomEnded'` or `error: 'RoomExpired'`.
- `POST /api/rooms/:id/end` requires authentication (`requireAuth`), verifies `room.hostId === user.id`, marks the room `ENDED`, and triggers `onRoomLifecycleClosed` callbacks.
- `server/src/ws/server.ts` listens to `onRoomLifecycleClosed` to broadcast `room:ended` or `room:expired` to all connected sockets in that room and clean up `roomPendingRequests`.

## Frontend Behaviour

- `LeaveRoomDialog.tsx` lets hosts choose between **Leave room** and **End room for everyone**.
- When `room:ended` or `room:expired` is received (or a standalone `/room/:code` link returns `410` / `404`), `RoomView.tsx` / `JoinRoomModal.tsx` renders `RoomErrorScreen.tsx` with Sticky mascot recovery actions (**Create a new room**, **Join another room**, **Back to home**).
