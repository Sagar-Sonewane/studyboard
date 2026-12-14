# StudyBoard — Room Creation & Joining Flow

## Shared Dialog System (`AppDialog.tsx`)
- Width: `max-w-[500px]` on desktop, `calc(100vw - 32px)` on mobile.
- Surface: Warm paper `#F8F7F2`, `2px solid #15162B`, `rounded-[22px]`, `shadow-[5px_5px_0px_#15162B]`.
- Accessibility: Escape to close, backdrop click to close, focus restoration on close.

## Create Room (`CreateRoomModal.tsx`)
1. **Create State**: Sticky mascot + `"Let's create your study room."`, auto-focused room name input (`placeholder="DSA study group"`), inline validation, `"Create room →"` and `"Cancel"`.
2. **Loading State**: Animated Sticky mascot + `"Preparing your workspace..."`.
3. **Success State**: Celebrating Sticky mascot + `"Your room is ready!"` + reusable `<InviteDetails />` (Room code with Copy, Invitation link with Copy, native Web Share API when available), `"Copy invite link"`, and `"Enter room →"`.

## Join Room (`JoinRoomModal.tsx`)
- Supports both modal entry and standalone `/room/:code` deep links.
- Intelligent single input accepts either a room code or full invite URL.
- Clear error banners for invalid codes, unavailable rooms, or missing guest names.
- Never requests microphone access until actually entering the room.
