# StudyBoard — Critical Bug Fix Report

## Summary of Issues Investigated

During multi-device testing across the Vercel frontend (`https://studyboard-bice.vercel.app`) and Render backend (`https://studyboard-wo6r.onrender.com`), 11 issues were reported:

1. Both host and participant showed **Offline** in the workspace header.
2. Participant count showed **0** even with multiple users in the room.
3. The participant panel remained empty.
4. Whiteboard drawings still synchronised across devices despite **Offline** status.
5. Participants could click **Request to draw** and saw **Sent**.
6. Hosts never received drawing permission requests.
7. The view-only / drawing permission request card was oversized and poorly positioned.
8. Onboarding tour tooltips overlapped the drawing toolbar and voice controls.
9. The colour and stroke-width settings popover was clipped inside the toolbar container.
10. Old room codes remained accessible after all users left.
11. Bottom-right zoom controls and quick-tour prompt overlapped the tldraw watermark notice.

---

## Confirmed Root Causes & Fixes

### Issues 1–6: Presence Offline, Zero Participant Count & Lost Draw Permission Requests

- **Root Cause (Transport URL Double-Path)**:
  - `client/src/lib/api.ts` returned `VITE_WS_URL` verbatim (`wss://studyboard-wo6r.onrender.com/ws`), and `client/src/hooks/use-room-presence.ts` appended `/ws` again (`${WS_BASE_URL}/ws`), producing `wss://studyboard-wo6r.onrender.com/ws/ws`.
  - `server/src/index.ts` only upgrades `pathname === '/ws'` (presence) and `pathname === '/yjs'` (whiteboard), destroying all other upgrade paths.
  - Because `client/src/lib/yjs-sync.ts` already stripped `/ws/?$`, the Yjs whiteboard socket connected to `/yjs` and synced drawings (Issue 4), while the presence/permission socket on `/ws/ws` failed immediately (Issues 1–3, 6).
  - Additionally, `use-room-presence.ts` optimistically set `Sent` in `requestDrawPermission()` without verifying WebSocket `OPEN` state or awaiting a server acknowledgement (Issue 5).
- **Fixes Applied**:
  - `client/src/lib/api.ts`: Updated `getResolvedWsUrl()` to strip any trailing `/ws` or `/` so `${WS_BASE_URL}/ws` always resolves to `/ws`.
  - `client/src/hooks/use-room-presence.ts`: Added an explicit `PresenceConnectionStatus` state machine (`initialising`, `connecting`, `joining`, `connected`, `reconnecting`, `offline`, `failed`, `room_ended`, `room_expired`), bounded exponential backoff with jitter, cold-start slow-connection indicator (`isSlowConnection` after 4.5s), `participantId` resynchronisation, `hasLoadedRoster`, and server-acknowledged `DrawRequestState` (`idle`, `sending`, `pending`, `approved`, `declined`, `failed`).
  - `server/src/ws/server.ts`: Added authoritative host verification from Prisma/in-memory room records on `room:join`, idempotent reconnect handling preserving `canDraw` and colour without duplicating participants, stale close protection, server-tracked `roomPendingRequests` with `board:draw_permission_ack` and host restore on `presence:sync`.
  - `client/src/components/room/RoomView.tsx` & `ParticipantPanel.tsx`: Replaced misleading `0` counts before load with `—`, added independent/degraded header sync indicator (`Live`, `Connecting...`, `Still connecting...`, `Canvas live · Presence offline`, `Offline` + `Retry`), `"Participant information unavailable"` fallback, top-right non-blocking draw permission notifications, and a `Pending requests` section in `ParticipantPanel`.

### Issue 7: Oversized View-Only / Request-to-Draw Card

- **Root Cause**: `WhiteboardToolbar.tsx` rendered a full-height bordered card for view-only guests instead of a compact floating dock.
- **Fix Applied**: Replaced the oversized card in `client/src/components/whiteboard/WhiteboardToolbar.tsx` with a compact floating pill/dock (`View only` + `Request to draw` / `Sending...` / `Waiting...` / `Declined` + `Try again` / `Reconnect to request`).

### Issue 8: Onboarding Tooltip Overlapping Toolbar & Voice Controls

- **Root Cause**: `WorkspaceTour.tsx` used naive clamping on `top`/`left` coordinates inside its container, causing step 1 to overlap the left drawing toolbar and bottom-left voice dock.
- **Fix Applied**: Rewrote `client/src/components/room/WorkspaceTour.tsx` to render via `createPortal(..., document.body)` and compute collision-aware placement using `getBoundingClientRect()` for both target and tooltip, flipping/shifting to avoid target intersections and recalculating on resize/scroll. Updated `client/src/hooks/useRoomTour.ts` with `preferredPlacement` and `requiresDrawPermission` so view-only guests skip draw-only steps.

### Issue 9: Colour & Pen-Width Panel Clipping

- **Root Cause**: `WhiteboardToolbar.tsx` rendered the palette/size popover directly inside the toolbar (`md:max-h-[82vh]` + `overflow-x-auto`), clipping it at the toolbar/viewport boundary.
- **Fix Applied**: Rendered the Colour & Stroke-Width popover via `createPortal(..., document.body)` in `WhiteboardToolbar.tsx` with viewport clamping (16px margin), responsive height limits, live stroke preview, stroke-width slider + numeric px readout, Escape/outside-click dismissal, and a mobile bottom sheet.

### Issue 10: Old Room Codes Remaining Accessible

- **Root Cause**: `server/src/ws/server.ts` and `server/src/routes/rooms.ts` never transitioned rooms to `ENDED` or `EXPIRED` when unused or after all participants left.
- **Fix Applied**:
  - Created `server/src/services/room-lifecycle.ts` managing `CREATED`, `ACTIVE`, `EMPTY_PENDING_EXPIRY`, `ENDED`, and `EXPIRED` states (15-minute unused room expiration, 60-second empty-room grace period, DB `RoomStatus` persistence).
  - Integrated lifecycle checks into `server/src/routes/rooms.ts` (`GET /api/rooms/:inviteCode`, `POST /api/rooms/:id/join`, and new `POST /api/rooms/:id/end`), returning HTTP `410` (`RoomEnded` / `RoomExpired`).
  - Updated `server/src/ws/server.ts` to schedule empty-room expiry when the last participant leaves and broadcast `room:ended` / `room:expired` on room close.
  - Added `client/src/components/room/RoomErrorScreen.tsx`, updated `JoinRoomModal.tsx` to display it on `RoomEnded` / `RoomExpired` / `404` on standalone `/room/:code` routes, and updated `LeaveRoomDialog.tsx` with host-only `"End room for everyone"`.

### Issue 11: Bottom-Right Controls Overlapping Watermark & Tour Prompt

- **Root Cause**: `WhiteboardCanvas.tsx` placed zoom controls at `bottom-4 right-4` directly over tldraw's bottom-right watermark notice, and `RoomView.tsx` placed the Quick tour prompt at `bottom-16 right-4`.
- **Fix Applied**: Moved viewport zoom controls in `WhiteboardCanvas.tsx` to `bottom-11 right-4` (clearing tldraw's watermark) and moved the Quick tour prompt in `RoomView.tsx` to `top-[72px] right-4`.
