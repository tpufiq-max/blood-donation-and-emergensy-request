# Blood Donation & Emergency Request Management System

A full-stack MERN application for managing blood bank inventory, donor lifecycle, and emergency blood requests with priority-based triage, role-based access control, and atomic stock reservation on approval.

![Stack](https://img.shields.io/badge/MERN-stack-e11d48)
![Node](https://img.shields.io/badge/Node-18%2B-43853d)
![React](https://img.shields.io/badge/React-19-61dafb)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## Why this project

Blood-bank workflows have a common failure mode: **two operators approving the same request at the same time and over-drawing inventory**. This project models that risk and solves it with an atomic, conditional update on the stock document. Beyond that, it ships the building blocks of a real internal tool — JWT auth, role-based routes, validation, rate limiting, structured error handling, and a polished React UI.

## Highlights

- **JWT authentication + RBAC** — `admin`, `hospital`, `staff` roles; admin-only mutations are gated server-side
- **Atomic approval flow** — approving a request uses `findOneAndUpdate({ _id, availableUnits: { $gte: units } }, { $inc: { availableUnits: -units } })` so you can't approve two requests that exceed available stock; on history-write failure the units are refunded (compensating action)
- **Emergency triage** — requests carry a `Normal | Urgent | Critical` priority; the API surfaces critical-pending items first via aggregation
- **Donor eligibility** — 90-day cooldown is computed from `lastDonationDate` and exposed as a Mongo virtual
- **Stock history audit trail** — every change records previous → new amount, source (`manual` / `request-approval`), and the user who performed it
- **Real validation** with `express-validator`; consistent error envelope across the API
- **Hardened HTTP** — `helmet`, `cors` allowlist from env, global + per-route rate limiting, request logging via `morgan`, gzip via `compression`
- **Polished React UI** — Tailwind v4, mobile-responsive sidebar, three Chart.js dashboards, low-stock alerts, toast notifications

## Tech stack

| Layer        | Tech |
|--------------|------|
| Frontend     | React 19, React Router 7, Tailwind CSS v4 (`@tailwindcss/vite`), Chart.js / react-chartjs-2, react-hot-toast, Vite (rolldown-vite) |
| Backend      | Node.js, Express 4 (ESM), Mongoose 7 |
| Database     | MongoDB |
| Auth         | JSON Web Tokens (HS256), bcryptjs |
| Hardening    | helmet, express-rate-limit, express-validator, morgan, compression |

## Architecture

```
┌────────────────────┐        HTTPS / JSON         ┌──────────────────────┐
│ React SPA (Vite)   │ ───────────────────────►    │ Express API (ESM)    │
│  - AuthContext     │   Authorization: Bearer …   │  - helmet, cors,     │
│  - api.js (fetch)  │                             │    rate-limit, gzip  │
│  - ProtectedRoute  │ ◄───────────────────────    │  - validators        │
│  - Tailwind v4     │                             │  - JWT + RBAC        │
└────────────────────┘                             │  - asyncHandler      │
                                                   │  - central errors    │
                                                   └──────────┬───────────┘
                                                              │ Mongoose
                                                              ▼
                                                   ┌──────────────────────┐
                                                   │ MongoDB              │
                                                   │  Users · Donors      │
                                                   │  Stock · History     │
                                                   │  Requests            │
                                                   └──────────────────────┘
```

## Project layout

```
.
├── backend
│   ├── config/db.js
│   ├── controllers/        # auth, donor, request, stock, stats
│   ├── middleware/         # auth (protect+requireRole), validate, errorHandler
│   ├── models/             # User, Donor, Stock, StockHistory, Request
│   ├── routes/             # /auth /donors /stock /requests /stats
│   ├── scripts/            # seedAdmin.js, seedData.js
│   ├── utils/              # ApiError + asyncHandler, jwt
│   ├── server.js
│   └── .env.example
└── frontend
    ├── src
    │   ├── components/     # Modal, Spinner, StatCard, StatusBadge, PriorityBadge, ProtectedRoute, EmptyState
    │   ├── context/        # AuthContext
    │   ├── layout/         # DashboardLayout
    │   ├── lib/            # api.js (fetch wrapper + token store)
    │   ├── pages/          # Login, Dashboard, Donors, BloodStock, Requests, Settings
    │   ├── App.jsx
    │   └── main.jsx
    └── .env.example
```

## Getting started

### Prerequisites

- Node.js 18+
- A running MongoDB (local `mongod`, Docker, or MongoDB Atlas)

### 1. Clone & install

```bash
git clone https://github.com/<your-username>/blood-donation-and-emergensy-request.git
cd blood-donation-and-emergensy-request

# Backend
cd backend
cp .env.example .env      # adjust MONGO_URI + JWT_SECRET
npm install

# Frontend
cd ../frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
```

### 2. Seed the database

```bash
cd ../backend
npm run seed:admin        # creates default admin user
npm run seed:data         # 8 stock entries, 10 donors, 6 requests
# or both:
npm run seed:all
```

Default admin (override via `.env`):

```
admin@blood.com / Admin@123
```

### 3. Run

```bash
# Terminal 1 — API
cd backend
npm run dev               # nodemon, port 5000

# Terminal 2 — UI
cd frontend
npm run dev               # vite, port 5173
```

Open `http://localhost:5173` and use the **Use demo** button on the login screen.

## Environment variables

### Backend (`backend/.env`)

| Var | Default | Notes |
|---|---|---|
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | enables verbose morgan + stack traces |
| `MONGO_URI` | — | required |
| `JWT_SECRET` | — | required, use a long random string |
| `JWT_EXPIRES_IN` | `7d` | token lifetime |
| `BCRYPT_ROUNDS` | `10` | password hashing cost |
| `CORS_ORIGIN` | `http://localhost:5173` | comma-separated, or `*` |
| `RATE_LIMIT_WINDOW_MS` | `900000` | 15 min |
| `RATE_LIMIT_MAX` | `300` | requests per window per IP |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | — | used by `seed:admin` only |

### Frontend (`frontend/.env`)

| Var | Default |
|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` |

## API reference

All endpoints are JSON. Protected endpoints expect `Authorization: Bearer <jwt>`.

### Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | public | login → `{ token, user }`. Rate-limited (10 / 15 min) |
| GET  | `/api/auth/me` | required | current user |
| PATCH | `/api/auth/me` | required | update name / organization / bloodType |
| POST | `/api/auth/change-password` | required | rotate password |
| POST | `/api/auth/register` | admin | create staff/hospital/admin users |

### Donors

| Method | Path | Auth | Description |
|---|---|---|---|
| GET    | `/api/donors?q=&bloodGroup=&status=` | required | filterable list |
| POST   | `/api/donors` | required | add donor |
| PUT    | `/api/donors/:id` | required | update |
| PUT    | `/api/donors/:id/status` | required | approve / reject |
| POST   | `/api/donors/:id/log-donation` | required | record a successful donation, sets cooldown |
| DELETE | `/api/donors/:id` | admin | delete |

### Stock

| Method | Path | Auth | Description |
|---|---|---|---|
| GET    | `/api/stock` | required | list all blood-group rows |
| POST   | `/api/stock` | admin | create entry for a blood group |
| PATCH  | `/api/stock/:id` | admin | update `lowStockThreshold` |
| POST   | `/api/stock/:id/increment` | required | `{ units }` — adds to inventory + writes history |
| POST   | `/api/stock/:id/decrement` | required | `{ units }` — atomic, fails if insufficient |
| GET    | `/api/stock/history/all?bloodGroup=&limit=` | required | audit trail |

### Requests

| Method | Path | Auth | Description |
|---|---|---|---|
| GET    | `/api/requests?status=&priority=&bloodGroup=` | required | priority-weighted aggregation |
| POST   | `/api/requests` | required | create request |
| GET    | `/api/requests/:id` | required | one record |
| PUT    | `/api/requests/:id/status` | required | **Approve** atomically deducts stock |
| DELETE | `/api/requests/:id` | admin | delete |

### Stats

| Method | Path | Description |
|---|---|---|
| GET | `/api/stats/overview` | counts + total units + criticalPending + lowStockCount |
| GET | `/api/stats/requests-per-day` | last 14 days, gaps filled with zeros |
| GET | `/api/stats/stock-by-group` | for the dashboard bar chart |
| GET | `/api/stats/request-status-breakdown` | for the dashboard doughnut |

A Postman collection is included at [`docs/postman_collection.json`](./docs/postman_collection.json).

## Data model

```
User              { name, email (unique), passwordHash, role, bloodType?, isActive, lastLoginAt }
Donor             { name, bloodGroup, phone, email?, age?, gender?, status, lastDonationDate?, totalDonations }
Stock             { bloodGroup (unique), availableUnits, lowStockThreshold }
StockHistory      { bloodGroup, change, previous, newAmount, action, source, refId?, performedBy? }
Request           { name, hospitalName?, contactPhone?, bloodGroup, units, priority, status,
                    approvedBy?, approvedAt?, fulfilledFromStockId?, notes? }
```

## Security model

- Passwords are hashed with `bcryptjs` (configurable rounds); the hash is `select: false` and never returned by the API
- JWTs sign `{ id, role, email }` only; the user is re-fetched on every protected request and rejected if `isActive === false`
- All mutating routes pass through `express-validator` chains and a shared `validate` middleware
- 401 responses on the client trigger an `auth:expired` event that clears the token and redirects to login

## Known limitations / next steps

- Single-document atomicity is sufficient for stock — for multi-document workflows a Mongo replica set + transactions would be the next step
- No email/SMS notifications yet (a `nodemailer` wrapper is planned)
- No automated tests committed (Vitest + Supertest are good fits)
- No CI/CD workflow yet

## License

MIT
