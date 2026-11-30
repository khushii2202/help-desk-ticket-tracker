# Help Desk Ticket Tracker

Full-stack Support Ticket Tracker built with **Node.js + Express + TypeScript + MongoDB (Mongoose)** on the backend and **React + TypeScript + Material UI (MUI)** on the frontend.

---

## Backend (`backend/`)

REST API following a **Routes → Controller → Service → Repository** architecture.

### Tech Stack

- **Runtime & Framework:** Node.js, Express 5, TypeScript
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT Access Token (`Authorization: Bearer <token>`) + Refresh Token (`httpOnly` cookie with rotation stored hashed in MongoDB)
- **Validation:** Zod
- **Real-time:** Socket.IO (`socket.io`) for live ticket status & comment updates
- **Security:** `helmet`, `cors` (with credentials), `bcryptjs`, `cookie-parser`, `express-rate-limit`
- **Testing:** Vitest, Supertest, `mongodb-memory-server`

## Project Structure (`backend/src`)

```text
src/
├── config/          # Environment validation (env.ts), MongoDB (db.ts), Socket.IO (socket.ts)
├── controllers/     # HTTP request/response handlers (auth, ticket, user)
├── middleware/      # Auth/role guards, Zod validators, rateLimiters, central error & 404 handlers
├── models/          # Mongoose schemas (User, Ticket, Comment, RefreshToken)
├── repositories/    # Database query layer
├── routes/          # Express route definitions mounted under /api
├── scripts/         # Database seed script (seed.ts)
├── services/        # Business logic layer
├── types/           # Domain enums and Express Request type augmentation
├── utils/           # AppError, apiResponse, asyncHandler, jwt, cookie helpers
├── validators/      # Zod request schemas
├── app.ts           # Express app configuration
└── server.ts        # Server startup & graceful shutdown
```

## Getting Started

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update the values as needed:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
JWT_ACCESS_SECRET=replace_with_a_strong_access_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=replace_with_a_strong_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### 3. Seed Initial Users

Seeds 1 Admin, 1 Agent, and 2 Employees (idempotent — skips existing emails):

```bash
npm run seed
```

| Role | Email | Password |
| --- | --- | --- |
| `admin` | `admin@helpdesk.com` | `Password123!` |
| `agent` | `agent@helpdesk.com` | `Password123!` |
| `employee` | `employee1@helpdesk.com` | `Password123!` |
| `employee` | `employee2@helpdesk.com` | `Password123!` |

### 4. Run the Server

```bash
# Development (watch mode)
npm run dev

# Typecheck
npm run typecheck

# Run automated API tests
npm test

# Production build & start
npm run build
npm start
```

## API Endpoints

Base URL: `http://localhost:5000/api`

### Health
- `GET /api/health` — API health check

### Authentication (`/api/auth`)
- `POST /api/auth/signup` — Register a new user (defaults to `employee`)
- `POST /api/auth/login` — Login; returns `accessToken` + user and sets `refreshToken` `httpOnly` cookie
- `POST /api/auth/refresh` — Rotates `refreshToken` cookie and returns a new `accessToken`
- `POST /api/auth/logout` — Revokes refresh token and clears cookie
- `GET /api/auth/me` — Get logged-in user profile (Protected)

### Tickets (`/api/tickets` — Protected)
- `POST /api/tickets` — Create a ticket (Any authenticated user)
- `GET /api/tickets` — List tickets with `search`, `status`, `priority`, `page`, `limit`, and `meta.total` (Employees see own tickets; Agents & Admins see all)
- `GET /api/tickets/:id` — View ticket details and comments (Owner, Agent, or Admin)
- `PATCH /api/tickets/:id/status` — Update ticket status (`open` | `in_progress` | `resolved` | `closed`) (Agent & Admin)
- `PATCH /api/tickets/:id/assign` — Assign ticket to self (Agent & Admin)
- `DELETE /api/tickets/:id` — Delete ticket (Owner only, while status is `open`)
- `POST /api/tickets/:id/comments` — Add a comment (Owner, Agent, or Admin)

### Users (`/api/users` — Admin only)
- `GET /api/users` — List all users
- `PATCH /api/users/:id/role` — Update a user's role (`employee` | `agent` | `admin`)

## Response Format

Success:
```json
{
  "success": true,
  "message": "...",
  "data": {},
  "meta": {
    "total": 20,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```

Error:
```json
{
  "success": false,
  "message": "...",
  "errors": [
    { "field": "title", "message": "Title must be at least 5 characters" }
  ]
}
```

---

## Frontend (`frontend/`)

Responsive pastel-themed SPA built with **React**, **TypeScript**, **Vite**, and **Material UI (MUI)**.

### Tech Stack

- **Framework & UI:** React 19, TypeScript, Vite, Material UI (`@mui/material`, `@mui/icons-material`)
- **State Management:** Zustand (`useAuthStore`)
- **HTTP & Auth:** Axios (`makeRequest` helper with `withCredentials: true` and automatic `401` refresh token retry)
- **Routing:** React Router (`ProtectedRoute`, `PublicOnlyRoute`, `RoleRoute`)
- **Validation & Notifications:** Zod, `react-hot-toast`
- **Real-time:** `socket.io-client` for live status & comment updates

### Project Structure (`frontend/src`)

```text
src/
├── api/             # Reusable makeRequest helper, Socket.IO client, authApi, ticketApi, userApi
├── components/      # AppLayout, AuthLayout, CreateTicketDialog, StateFeedback, Badges, Route guards
├── hooks/           # Custom hooks (useDebounce)
├── pages/           # Login, Signup, Dashboard, TicketDetails, Profile, AdminUsers
├── store/           # Zustand authStore
├── theme/           # Pastel responsive MUI theme
├── types/           # TypeScript interfaces for auth, tickets, comments, pagination
└── validations/     # Zod form validation schemas & validateWithZod helper
```

### Getting Started

#### 1. Install Dependencies

```bash
cd frontend
npm install
```

#### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

#### 3. Run the App

```bash
# Development server (http://localhost:5173)
npm run dev

# Typecheck
npm run typecheck

# Production build
npm run build
```

### Pages & Role Behavior

- `/login` & `/signup` — JWT authentication with Zod form validation and toast feedback
- `/dashboard` — Role-scoped ticket listing (Employees see own tickets; Agents & Admins see all), debounced title search, status/priority filters, pagination, and ticket creation
- `/tickets/:id` — Ticket details, comments, owner-only delete (when `open`), Agent/Admin **"Assign to me"** & status controls, and read-only notice for Employees
- `/profile` — Logged-in user profile and role permissions
- `/admin/users` — Admin-only user role management (`employee` | `agent` | `admin`)
