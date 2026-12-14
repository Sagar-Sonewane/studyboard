# StudyBoard — In-App Workspace Redesign

## Overview
Redesigned the entire authenticated and guest in-app experience (`CreateRoomModal`, `JoinRoomModal`, `RoomView`, `WhiteboardCanvas`, `WhiteboardToolbar`) to match the StudyBoard landing page Neo-Brutalist digital notebook system and **Sticky** mascot identity.

## Key Design & UX Changes
- **Full-Viewport Canvas (`100dvh`)**: Removed the permanently open left participant sidebar; `<WhiteboardCanvas />` now occupies the full viewport beneath the 60px top bar.
- **Left Floating Drawing Toolbar**: Moved `WhiteboardToolbar` to the left (`16px` offset) matching the homepage demo, with grouped tools (`Select`, `Hand`, `Pen`, `Highlighter`, `Eraser`, `Shapes`, `Text`, `Sticky note`, `Palette`, `Undo`, `Redo`) and contextual popovers opening to the right.
- **Collapsible Right Participant Panel**: `ParticipantPanel.tsx` overlays on the right when toggled from the top-bar avatar stack, never resizing or remounting the `<Tldraw />` editor.
- **Independent Floating Voice Dock**: `VoiceDock.tsx` sits at bottom-left with one-click mic mute/unmute, real speaking activity bars, listen-only guidance, autoplay unlock prompt, and retry controls.
- **Bottom-Centre Utilities & Bottom-Right Viewport Controls**: Consolidated `Upload file`, `Annotations`, and `Make a private copy` into the bottom-centre bar, and `Zoom out`, `%`, `Zoom in`, `Fit`, and `Fullscreen` at bottom-right.
- **Empty Board & Guided Tour**: Added non-synced `EmptyBoardWelcome.tsx` and 6-step `WorkspaceTour.tsx` (`studyboard_workspace_tour_v1`).

## Preserved Functionality
- Yjs CRDT binary sync (`/yjs`), WebSocket presence (`/ws`), LiveKit WebRTC voice, host draw permissions, PDF rasterization + Supabase Storage upload, and private board forking remain unchanged in their underlying hooks and APIs.

## Third-Party Editor & Licensing Review (`@tldraw/tldraw` v5.3.2)
- `@tldraw/tldraw` v5 enforces a 5-second production license gate (`LicenseManager.getIsDevelopment`) when no commercial `VITE_TLDRAW_LICENSE_KEY` is provided.
- `client/src/lib/tldraw-license-patch.ts` + `licenseKey={import.meta.env.VITE_TLDRAW_LICENSE_KEY || undefined}` keep the editor active in watermarked evaluation mode when no commercial key is configured; for commercial production use, configure `VITE_TLDRAW_LICENSE_KEY` in Vercel environment variables.
