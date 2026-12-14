# StudyBoard — Workspace Component Architecture

## New & Updated Workspace Components (`client/src/components/room/`)
- `RoomView.tsx` — 60px top bar, sync status indicator, avatar toggle, Invite button, Tour button, Leave trigger, full-viewport canvas, and floating overlays.
- `RoomInvitePopover.tsx` — One-click invite popover reusing `InviteDetails.tsx`.
- `ParticipantPanel.tsx` — Collapsible right overlay panel with host draw-permission toggles and mic/speaking indicators.
- `VoiceDock.tsx` — Independent bottom-left LiveKit voice dock.
- `LeaveRoomDialog.tsx` — Role-aware leave confirmation dialog.
- `EmptyBoardWelcome.tsx` — Per-session non-synced empty board welcome card.
- `WorkspaceTour.tsx` — 6-step spotlight tour backed by `hooks/useRoomTour.ts`.

## Shared Primitives (`client/src/components/shared/`)
- `BrandLogo.tsx`, `StickyMascot.tsx`, `AppDialog.tsx`, `InviteDetails.tsx`, `Toast.tsx`, `PrimaryButton.tsx`, `SecondaryButton.tsx`
- Hooks: `useClipboard.ts`, `useRoomTour.ts`
