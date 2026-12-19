# StudyBoard — Multi-User Verification

## Automated Verification Executed

Executed `verify-realtime.mjs` against the compiled server (`node server/dist/index.js` on `127.0.0.1:4123`, in-memory room mode):

1. **Health & WebSocket Path Guard**:
   - `GET /api/health` returned `200`.
   - WebSocket upgrade to `/ws/ws` was rejected; `/ws` succeeded.
2. **Host Room Creation & Presence**:
   - Host created room via `POST /api/rooms` and joined `/ws` via `room:join`.
   - Server returned `presence:sync` with `participants.length === 1`, `isHost: true`, `canDraw: true`.
3. **Guest Join & Authoritative Roster**:
   - Guest resolved invite via `GET /api/rooms/:inviteCode` (`200`), joined via `POST /api/rooms/:id/join` (`200`), and joined `/ws`.
   - Both Host (`presence:join`) and Guest (`presence:sync`) observed `2` participants.
4. **Draw Permission Lifecycle**:
   - Guest sent `board:draw_permission_requested`; server replied with `board:draw_permission_ack` (`state: 'pending'`) and delivered `board:draw_permission_requested` with `requestId` to Host.
   - Host sent `board:draw_permission_granted`; Guest received `board:draw_permission_granted`.
   - Host sent `board:draw_permission_revoked`; Guest received `board:draw_permission_revoked`.
   - Guest requested again and Host sent `board:draw_permission_denied`; Guest received `board:draw_permission_denied`.
5. **Idempotent Reconnection**:
   - Host opened a second WebSocket with the same `participantId` and closed the first; `presence:sync` maintained `2` participants with zero duplicates.
6. **End Room for Everyone**:
   - Host called `POST /api/rooms/:id/end` (`200`); Guest received `room:ended` over `/ws`.
   - Subsequent `GET /api/rooms/:inviteCode` returned HTTP `410` with `error: 'RoomEnded'`.

## Manual Browser Checklist (Deployed Vercel + Render)

Because Chrome remote debugging (`DevToolsActivePort`) was unavailable in this environment, perform these visual checks in two separate browsers/devices on `https://studyboard-bice.vercel.app`:
- Verify header shows `Live` and accurate participant count (`1` -> `2`).
- Verify view-only guest sees the compact left `View only / Request to draw` dock, and host receives the top-right notification + `ParticipantPanel` pending request.
- Verify colour & stroke-width popover opens unclipped next to the palette button (and as a bottom sheet on mobile).
- Verify onboarding tour tooltips do not overlap the left toolbar, voice dock, or bottom-right zoom controls.
