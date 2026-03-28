# Backend (Node.js + MySQL)

## Setup
1. Create MySQL database and tables:
   - Run `backend/sql/schema.sql` in your MySQL client.
2. Configure env:
   -  `backend/.env` and update credentials.
3. Install deps:
   - `npm install`

## Run
- Dev: `npm run dev`
- Prod: `npm start`

Server listens on `http://localhost:8000` by default.

## API
- `POST /api/donors/register/`
- `GET /api/donors/:id/`
- `GET /api/donors/:id/donations/`
- `PATCH /api/donors/:id/toggle/`
- `POST /api/requests/`
- `GET /api/requests/:id/matches/`

## WebSocket
- `ws://localhost:8000/ws/donor/:donorId/`
  - Receives `blood_request_alert` and `request_update` events.
