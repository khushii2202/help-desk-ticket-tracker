# Help Desk Ticket Tracker — Backend

REST API for the Support Ticket Tracker built with **Node.js**, **Express**, **TypeScript**, and **MongoDB (Mongoose)** following a **Routes → Controller → Service → Repository** architecture.

## Tech Stack

- **Runtime & Framework:** Node.js, Express 5, TypeScript
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT Access Token (`Authorization: Bearer <token>`) + Refresh Token (`httpOnly` cookie with rotation stored hashed in MongoDB)
- **Validation:** Zod
- **Security:** `helmet`, `cors` (with credentials), `bcryptjs`, `cookie-parser`

## Project Structure (`backend/src`)

```text
src/
├── config/          # Environment validation (env.ts) and MongoDB connection (db.ts)
├── controllers/     # HTTP request/response handlers (auth, ticket, user)
├── middleware/      # Auth/role guards, Zod validators, central error & 404 handlers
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
