# Frontend (Vite + React)

## Setup
1. Install deps:
   - `npm install`

## Run
- Dev: `npm run dev`

App runs on `http://localhost:5173` by default.

## API / WS config
The frontend talks to the backend via Vite proxy in `frontend/vite.config.js`:
- REST: `/api` -> `http://localhost:8000`
- WS: `/ws` -> `http://localhost:8000`

You can override with env:
- `VITE_API_URL`
- `VITE_WS_URL`
