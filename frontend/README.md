# CampusFlow — Integrated Campus Classroom & Maintenance Management System (Frontend)

React 18 + Vite + Tailwind CSS frontend for floor-wise classroom availability visualization, conflict-aware room booking, maintenance issue reporting with photo evidence, staff triage, and campus analytics.

## Setup

```bash
cd frontend
npm install
npm run dev
```

Build & lint:

```bash
npm run build
npm run lint
```

## Environment Variables

Configure via `.env` (see `.env.example`):

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL for the backend REST API |
| `VITE_ENABLE_MOCKS` | `false` | Set `true` to enable 404-only fallback to `src/services/mockData.js`; keep `false` to use the backend exclusively. |

### 404 Dev Fallback Behavior
- Only HTTP `404` responses on an endpoint trigger the mock data fallback for that endpoint (network errors and non-404 4xx/5xx responses always surface as real errors/toasts).
- When any endpoint falls back to mock data, an amber **DEV MODE** banner lists every mocked endpoint currently active.

## Demo Credentials

All demo accounts use password **`demo123`** (also available via One-Click Demo Role cards on `/login` and **Switch Demo Role** in the top bar):

| Role | Email | Password | Capabilities |
| --- | --- | --- | --- |
| `STUDENT` | `student@campus.edu` | `demo123` | Search rooms, book up to 2h, report issues, view tickets |
| `FACULTY` | `faculty@campus.edu` | `demo123` | Search rooms, book up to 4h, report issues, view tickets |
| Maintenance Staff (role: `STAFF`) | `staff@campus.edu` | `demo123` | Assigned-first dashboard, advance assigned tickets & add resolution notes |
| `ADMIN` | `admin@campus.edu` | `demo123` | Full access including room CRUD, ticket assignment, analytics & CSV export |

## Route & Role Matrix

| Route | `STUDENT` | `FACULTY` | `STAFF` | `ADMIN` | Notes |
| --- | --- | --- | --- | --- | --- |
| `/login` | Public | Public | Public | Public | Split auth + 4 one-click demo role cards |
| `/dashboard` | Yes | Yes | Yes | Yes | Role-aware KPIs; Staff sees assigned queue first |
| `/rooms` | Yes | Yes | No | Yes | Grid & Floor Map views, slot bar, Room Detail Drawer |
| `/bookings` | Yes | Yes | No | Yes | Upcoming / Past / Cancelled tabs, Rebook Similar, Cancel |
| `/maintenance/report` | Yes | Yes | No | Yes | Auto-suggested priority, CRITICAL room lock callout, photo upload |
| `/maintenance` | Yes | Yes | Yes | Yes | Table & Kanban board, Ticket Drawer, lightbox, forward-only staff moves |
| `/admin/rooms` | No | No | No | Yes | Room CRUD drawer, maintenance toggle, booking-guarded delete |
| `/admin/staff` | No | No | No | Yes | Add maintenance staff accounts and view workload |
| `/admin/analytics` | No | No | No | Yes | SVG/CSS charts, staff workload, inline dispatch, CSV export |
