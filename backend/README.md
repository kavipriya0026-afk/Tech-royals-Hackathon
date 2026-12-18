# CampusFlow Backend API

Node.js + Express + SQLite (`better-sqlite3`) REST API for CampusFlow — Integrated Campus Classroom & Maintenance Management System.

## Setup

One command setup & start:

```bash
cd backend
npm install && npm run seed && npm run dev
```

Scripts:
- `npm start`: Start production server (`node src/server.js`)
- `npm run dev`: Start development server with `nodemon`
- `npm run seed`: Wipe and recreate `./data/campusflow.db` with sample users, rooms, bookings, tickets, history, and notifications
- `npm run smoke`: Run automated end-to-end smoke tests (`scripts/smoke-test.js`)

## Environment Variables (`.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | HTTP server port |
| `JWT_SECRET` | `campusflow_super_secret_dev_key_change_in_prod` | HMAC secret for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration window |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin |
| `UPLOAD_DIR` | `uploads` | Directory for uploaded ticket images |
| `DB_PATH` | `./data/campusflow.db` | SQLite database file path |

## Demo Credentials

All seeded users use password **`demo123`**:

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| `ADMIN` | `admin@campus.edu` | `demo123` | Full campus administration |
| `STAFF` | `staff@campus.edu` | `demo123` | Maintenance engineer #1 |
| `STAFF` | `staff2@campus.edu` | `demo123` | Maintenance engineer #2 |
| `FACULTY` | `faculty@campus.edu` | `demo123` | Max 4h bookings |
| `STUDENT` | `student@campus.edu` | `demo123` | Max 2h bookings |

## Endpoint Matrix

| Method | Path | Role Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/login` | Public (10/min rate limit) | Login and receive JWT |
| `POST` | `/api/auth/register` | Public (`STUDENT`/`FACULTY` only) | Register and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Current user profile |
| `GET` | `/api/rooms` | Authenticated | List rooms with live/slot status |
| `GET` | `/api/rooms/:id` | Authenticated | Room details, timeline, linked tickets |
| `POST` | `/api/rooms` | `ADMIN` | Create classroom |
| `PATCH` | `/api/rooms/:id` | `ADMIN` | Update classroom (blocked if critical ticket open) |
| `DELETE` | `/api/rooms/:id` | `ADMIN` | Delete classroom (blocked if future bookings/open tickets) |
| `GET` | `/api/bookings` | Authenticated | Role-scoped bookings |
| `POST` | `/api/bookings` | Authenticated | Transactional booking with 409 conflict + suggestions |
| `PATCH` | `/api/bookings/:id/cancel` | Owner or `ADMIN` | Cancel upcoming confirmed booking |
| `GET` | `/api/tickets` | Authenticated | Role-filtered tickets with history |
| `POST` | `/api/tickets` | Authenticated | Report ticket (+ optional photo, CRITICAL room lock) |
| `PATCH` | `/api/tickets/:id` | `ADMIN` / assigned `STAFF` | Assign, advance status, resolve & unlock room |
| `GET` | `/api/users` | `ADMIN` | List users with open ticket counts |
| `POST` | `/api/users` | `ADMIN` | Create a maintenance staff account |
| `GET` | `/api/dashboard/summary` | Authenticated | Role-scoped KPIs, floor health, feeds |
| `GET` | `/api/notifications` | Authenticated | Latest 20 notifications + unread count |
| `PATCH` | `/api/notifications/:id/read` | Owner | Mark notification read |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all notifications read |
| `GET` | `/api/analytics` | `ADMIN` | Utilization, categories, priorities, staff workload |
| `GET` | `/api/export/bookings.csv` | `ADMIN` | Download bookings CSV |
| `GET` | `/api/export/tickets.csv` | `ADMIN` | Download tickets CSV |
