# BloodLink

BloodLink is a full-stack blood donor application with:

- A React + Vite frontend for donor registration, login, dashboard, and blood request creation
- A Node.js + Express backend for authentication, donor management, request handling, and WebSocket alerts
- A MySQL database for donors, donations, requests, and donor responses

This repository contains both the frontend and backend in one project folder.

## Project Structure

```text
final-blod-bank/
  backend/
    sql/schema.sql
    src/
  frontend/
    src/
```

## Features

- Donor registration and login with JWT authentication
- Donor dashboard with profile, donation history, and availability toggle
- Blood request creation with urgency, location, and contact details
- Matching donors by blood group and city
- Real-time donor alerts over WebSocket

## Tech Stack

### Frontend

- React 18
- Vite
- Axios
- React Router

### Backend

- Node.js
- Express
- MySQL using `mysql2`
- JWT auth with `jsonwebtoken`
- WebSockets using `ws`

## Local Development

### 1. Clone and install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Create the database

Run the schema file in your MySQL server:

```sql
SOURCE backend/sql/schema.sql;
```

This creates:

- `donors`
- `donations`
- `requests`
- `request_responses`

### 3. Configure backend environment

Create `backend/.env` with values like:

```env
PORT=8000
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=bloodlink
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES=7d
CORS_ORIGINS=http://localhost:5173
```

### 4. Run the backend

```bash
cd backend
npm run dev
```

Backend default URL:

```text
http://localhost:8000
```

Health check:

```text
GET /health
```

### 5. Run the frontend

```bash
cd frontend
npm run dev
```

Frontend default URL:

```text
http://localhost:5173
```

In local development, Vite proxies:

- `/api` -> `http://localhost:8000`
- `/ws` -> `http://localhost:8000`

## Important API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Donors

- `GET /api/donors/stats/summary/`
- `GET /api/donors/:id/`
- `GET /api/donors/:id/donations/`
- `PATCH /api/donors/:id/toggle/`

### Requests

- `POST /api/requests/`
- `GET /api/requests/:id/matches/`

### WebSocket

Donor socket endpoint:

```text
ws://localhost:8000/ws/donor/:donorId/?token=<jwt>
```

## Frontend Environment For Production

For cloud deployment, do not rely on the Vite dev proxy. Build the frontend with explicit production URLs:

```env
VITE_API_URL=https://your-api-domain.com/api
VITE_WS_URL=wss://your-api-domain.com/ws/donor
```

Examples:

- `VITE_API_URL=https://api.bloodlink.example/api`
- `VITE_WS_URL=wss://api.bloodlink.example/ws/donor`

## Deploying On Cloud With RDS

If you want to deploy this project on cloud and use RDS, the recommended architecture is:

- Frontend on Vercel, Netlify, S3 + CloudFront, or any static hosting
- Backend on EC2, ECS, Render, Railway, Azure App Service, or any Node-compatible host
- Database on Amazon RDS MySQL

### RDS usage

1. Create an Amazon RDS MySQL instance.
2. Create a database named `bloodlink` or update `DB_NAME` to your chosen name.
3. Run `backend/sql/schema.sql` against the RDS database.
4. Update backend environment variables to use the RDS endpoint.

Example backend production env:

```env
PORT=8000
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_PORT=3306
DB_USER=your_rds_user
DB_PASSWORD=your_rds_password
DB_NAME=bloodlink
JWT_SECRET=use_a_strong_random_secret
JWT_EXPIRES=7d
CORS_ORIGINS=https://your-frontend-domain.com
```

## Changes Required Before Cloud Deployment

The current codebase is close to deployable, but these are the important changes and checks required:

### 1. Move database from local MySQL to RDS

No code change is required if you provide:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

The backend already reads these from environment variables in `backend/src/db.js`.

### 2. Configure production frontend URLs

Local development uses Vite proxy, but production does not.

Required:

- Set `VITE_API_URL` to your deployed backend API URL
- Set `VITE_WS_URL` to your deployed backend WebSocket URL using `wss://`

Without this, the frontend will still try to call relative local routes.

### 3. Update CORS for deployed frontend

The backend currently allows `http://localhost:5173` by default.

For production, set:

```env
CORS_ORIGINS=https://your-frontend-domain.com
```

If you use multiple frontend domains, separate them with commas.

### 4. Use HTTPS and secure WebSockets

In production:

- frontend should load over `https://`
- WebSocket URL should use `wss://`

This is required by most browsers when the site is served securely.

### 5. Keep `JWT_SECRET` in cloud secrets, not in repo

Do not commit real secrets in `backend/.env`.

Store these in your cloud provider's environment variable or secret manager system:

- `JWT_SECRET`
- `DB_PASSWORD`
- `DB_USER`
- `DB_HOST`

### 6. Open networking correctly between app and RDS

You must allow the backend server to connect to RDS on port `3306`.

Typical setup:

- RDS should not be publicly open to the internet unless absolutely necessary
- Allow inbound MySQL access only from the backend server or backend VPC/security group

### 7. Ensure WebSocket support on your backend host or reverse proxy

This app uses native WebSockets from `backend/src/ws.js`.

Your hosting platform or reverse proxy must support:

- HTTP upgrade requests
- persistent WebSocket connections

If you use Nginx, load balancers, or cloud reverse proxies, WebSocket forwarding must be enabled.

### 8. Add process management for backend

For production, do not run `nodemon`.

Use one of:

- `npm start`
- PM2
- Docker
- a managed Node hosting service

### 9. Consider SSL for RDS

For a stronger production setup, connect to RDS with SSL enabled.

This project does not currently configure MySQL SSL options in `backend/src/db.js`, so if your RDS policy requires SSL, you should update the pool config to include the correct `ssl` settings.

### 10. Add logging, monitoring, and backups

Recommended for production:

- enable RDS automated backups
- monitor backend logs
- monitor database CPU/connections/storage
- set alerts for downtime or failed health checks

## Recommended Cloud Deployment Flow

1. Create RDS MySQL.
2. Run `backend/sql/schema.sql` on RDS.
3. Deploy backend with production env variables.
4. Confirm `GET /health` works publicly.
5. Deploy frontend with `VITE_API_URL` and `VITE_WS_URL`.
6. Test login, registration, request creation, and WebSocket donor alerts.

## Optional Improvements Before Production

These are not strictly required, but they would make deployment safer and more scalable:

- Add `.env.example` files for frontend and backend
- Add Dockerfiles for frontend and backend
- Add database migration tooling instead of relying only on `schema.sql`
- Add rate limiting for auth and request endpoints
- Add stronger validation for request and donor payloads
- Add centralized error logging
- Add a reverse proxy such as Nginx for TLS termination

## Notes About Current Implementation

- Backend auth depends on `JWT_SECRET`; the server will fail auth routes if it is missing.
- Frontend stores JWT and donor ID in `localStorage`.
- WebSocket connections include the JWT as a query parameter.
- Request matching currently uses `blood_group` and `city`.

## Useful Commands

### Backend

```bash
cd backend
npm run dev
npm start
```

### Frontend

```bash
cd frontend
npm run dev
npm run build
npm run preview
```

## Deployment Checklist

- Backend environment variables configured
- Frontend environment variables configured
- RDS schema imported
- CORS origin updated
- HTTPS enabled
- `wss://` WebSocket URL configured
- Backend host supports WebSockets
- Secrets stored outside git
- Health check verified

## License

Add your preferred license before publishing or deploying publicly.
