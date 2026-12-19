# StudyBoard — Render & Vercel Deployment Guide

## Architecture Split

- **Frontend**: Vercel (`client/`, Vite + React SPA with `client/vercel.json` rewrites)
- **Backend**: Render Web Service (`server/`, Node.js + Express + `ws` + Prisma)
- **Database & Storage**: Supabase (PostgreSQL + Storage)
- **Voice**: LiveKit Cloud

## Environment Variables

### Vercel (Frontend — `Config` variables)
- `VITE_API_URL`: `https://<your-render-service>.onrender.com`
- `VITE_WS_URL`: `wss://<your-render-service>.onrender.com` (note: `client/src/lib/api.ts` safely strips a trailing `/ws` if present, so both `wss://host` and `wss://host/ws` resolve to `/ws` for presence and `/yjs` for Yjs)
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase publishable/anon key

### Render (Backend)
- `PORT`: Provided automatically by Render (`server/src/index.ts` binds to `0.0.0.0:${PORT}`)
- `NODE_ENV`: `production`
- `CORS_ORIGIN`: Comma-separated allowed origins (e.g. `https://studyboard-bice.vercel.app`)
- `DATABASE_URL`: Supabase Postgres connection string
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`

## Cold-Start & WebSocket Compatibility

- Render free-tier instances spin down after inactivity and may take 30–60 seconds on the first request.
- `useRoomPresence` surfaces `"Connecting..."` initially and `"Still connecting... (server waking up)"` after 4.5 seconds, with bounded exponential backoff + jitter and manual **Retry**.
- Both `/ws` and `/yjs` run 30-second server-side WebSocket `ping()` heartbeats so Render's reverse proxy does not drop active sessions.
- `/api/health` provides a lightweight `200 OK` health check endpoint.
