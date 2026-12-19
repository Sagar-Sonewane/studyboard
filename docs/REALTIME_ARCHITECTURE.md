# StudyBoard — Real-Time Architecture

## Overview

StudyBoard separates real-time responsibilities across three distinct channels hosted behind the Express + Node HTTP server (`server/src/index.ts`) and LiveKit Cloud:

1. **Whiteboard CRDT Synchronisation (`/yjs`)**
   - **Client**: `client/src/lib/yjs-sync.ts` (`useYjsWhiteboardSync`)
   - **Server**: `server/src/ws/yjs.ts` (`setupYjsWebSocketServer`)
   - **Protocol**: `y-websocket` binary protocol over WebSocket (`wss://<backend>/yjs/<roomId>`).
   - **Keep-alive**: 30-second server `ping()` / `pong` heartbeat.

2. **Presence, Roster & Drawing Permissions (`/ws`)**
   - **Client**: `client/src/hooks/use-room-presence.ts` (`useRoomPresence`)
   - **Server**: `server/src/ws/server.ts` (`setupPresenceWebSocketServer`)
   - **URL Resolution**: `client/src/lib/api.ts` normalises `VITE_WS_URL` (stripping any trailing `/ws` or `/`) so `${WS_BASE_URL}/ws` always targets `/ws`, while `yjs-sync.ts` targets `/yjs`.
   - **Lifecycle & States**:
     - Client tracks `initialising` -> `connecting` -> `joining` -> `connected`, plus `reconnecting`, `offline`, `failed`, `room_ended`, and `room_expired`.
     - Server validates room availability and authoritative host identity (`dbRoom.hostId === userId`) on `room:join`.
     - Reconnections using the same `participantId` replace the stale socket idempotently without duplicating roster entries or resetting `canDraw` / assigned colour.
   - **Drawing Permissions**:
     - Guest emits `board:draw_permission_requested`.
     - Server stores the pending request in `roomPendingRequests`, replies with `board:draw_permission_ack`, and forwards `board:draw_permission_requested` to active hosts.
     - Host responds with `board:draw_permission_granted`, `board:draw_permission_denied`, or `board:draw_permission_revoked`.
     - Pending requests are restored to the host/requester on `presence:sync` after transient reconnects.

3. **Voice Communication (LiveKit Cloud)**
   - **Client**: `client/src/hooks/use-livekit-voice.ts`
   - **Server**: `server/src/services/livekit.ts` + `POST /api/rooms/:id/join` / `/token`
   - **Behaviour**: Independent of WebSocket presence; supports exponential backoff retry, browser WebAudio autoplay unlock (`room.startAudio()`), and listen-only fallback if microphone access is denied.

## Connection State Reporting in UI

`RoomView.tsx` combines Yjs canvas sync status (`syncStatus`) and presence WebSocket status (`presenceStatus`) without hiding failures:
- **Live**: Both Yjs and presence are connected.
- **Connecting... / Still connecting...**: Initial handshake or Render cold start (`isSlowConnection` after 4.5s).
- **Canvas live · Presence offline**: Degraded state when Yjs is synced but `/ws` presence is disconnected (includes manual **Retry**).
- **Offline**: Both Yjs and presence disconnected (includes manual **Retry**).
