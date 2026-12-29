# EventHub — Online Event Registration System

A full-stack **MERN** application where students discover and register for college
events (hackathons, workshops, fests, seminars, and more), receive QR-coded digital
tickets, and manage their registrations — with a complete admin dashboard for events,
registrations, users, categories, and analytics.

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19 (Vite), Tailwind CSS v4, React Router, Axios, React Hook Form, Recharts, React Hot Toast, Lucide Icons |
| Backend | Node.js, Express 5, JWT auth, bcryptjs, express-validator, Helmet, rate limiting, QRCode, Nodemailer |
| Database | MongoDB (Atlas) + Mongoose |

## Project Structure

```
Minor Project/
├─ frontend/                 # React + Vite client
│  └─ src/
│     ├─ components/         # UI kit + layout + EventCard
│     ├─ layouts/            # PublicLayout, DashboardLayout
│     ├─ pages/              # public / auth / user / admin
│     ├─ context/            # Auth + Theme providers
│     ├─ services/           # Axios API modules
│     ├─ routes/             # Protected route guards
│     └─ utils/              # constants, formatters
└─ backend/                  # Express REST API
   ├─ config/                # db connection
   ├─ controllers/           # route handlers
   ├─ middleware/            # auth, admin, error, validate, sanitize
   ├─ models/                # User, Event, Registration, Category, ...
   ├─ routes/                # /api/* routers
   ├─ validators/            # express-validator chains
   ├─ utils/                 # jwt, email, qr helpers
   ├─ app.js                 # express app
   ├─ server.js              # entry point
   └─ seed.js                # sample data seeder
```

## Prerequisites

- Node.js 18+ and npm
- A MongoDB database — local (`mongodb://127.0.0.1:27017`) or a free **MongoDB Atlas** cluster

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # then edit .env (see below)
npm run seed             # load sample data (admin, users, events)
npm run dev              # starts API on http://localhost:5000
```

**`backend/.env`:**
```
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=<a long random string>
JWT_EXPIRES_IN=7d
COOKIE_EXPIRES_DAYS=7
MONGO_URI=<your MongoDB connection string>

# Optional email (leave blank to log emails to console instead of sending)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="EventHub <no-reply@eventhub.dev>"
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev              # starts client on http://localhost:5173
```

The Vite dev server proxies `/api` → `http://localhost:5000`, so no extra config is
needed in development. For production, set `VITE_API_URL` to the deployed backend origin.

## Sample Login Credentials (after `npm run seed`)

| Role  | Email                 | Password   |
|-------|-----------------------|------------|
| Admin | admin@eventhub.dev    | Admin@123  |
| User  | user1@eventhub.dev … user10@eventhub.dev | User@123 |

## npm Scripts

**Backend:** `npm run dev` (nodemon) · `npm start` · `npm run seed` · `npm run seed:destroy`
**Frontend:** `npm run dev` · `npm run build` · `npm run preview`

## API Overview

Base URL: `/api`. All responses use `{ success, data|message, ... }`. Protected routes
require a JWT (sent as an HTTP-only cookie or `Authorization: Bearer <token>`).

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| POST | `/auth/logout` | public |
| GET  | `/auth/me` | authed |
| POST | `/auth/forgot-password` | public |
| POST | `/auth/reset-password` | public |

### Users
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/users/profile` | authed |
| PUT | `/users/profile` | authed |
| PUT | `/users/change-password` | authed |
| GET | `/users` | admin |
| PUT | `/users/:id/role` | admin |
| PUT | `/users/:id/status` | admin |

### Events
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/events` | public (filters: `category`, `eventType`, `search`, `sort`, `page`, `limit`) |
| GET | `/events/:id` | public (id or slug) |
| POST | `/events` | admin |
| PUT | `/events/:id` | admin |
| DELETE | `/events/:id` | admin |
| PATCH | `/events/:id/publish` | admin |

### Registrations
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/registrations` | authed |
| GET | `/registrations/my-registrations` | authed |
| GET | `/registrations/:id` | owner/admin |
| GET | `/registrations/:id/ticket` | owner/admin |
| PATCH | `/registrations/:id/cancel` | owner/admin |
| GET | `/registrations` | admin |
| PATCH | `/registrations/:id/status` | admin |
| POST | `/registrations/:id/check-in` | admin |

### Categories · Dashboard · Contact · Notifications
`/categories` (CRUD, admin writes) · `/dashboard/admin-stats`, `/dashboard/user-stats`,
`/dashboard/registration-analytics` · `/contact` (POST public, list/status admin) ·
`/notifications` (list, read-all).

## How the Website Works

EventHub has three kinds of users, each with a different experience.

### 1. Guest (not logged in)
- Lands on the **Home** page — hero, featured/upcoming events, categories, how-it-works, stats, testimonials.
- Can **browse all published events**, use search + filters (category, type, sort), and open any **Event Details** page.
- Can read **About** and submit the **Contact** form.
- Clicking **Register Now** on an event redirects to **Login** (registration requires an account).

### 2. Registered User / Participant
After signing up and logging in, a user gets a personal **dashboard** (sidebar layout):
- **Overview** — stat cards (total registrations, upcoming, completed, cancelled) + recent activity.
- **Register for an event** — open an event, click *Register Now*, choose tickets, confirm. The server
  checks the rules (deadline, capacity, duplicates) before creating the registration.
- **My Registrations** — every event they joined, with status and a one-click **cancel** (which frees the seat).
- **My Tickets** — a QR-coded ticket card per confirmed registration, downloadable as PDF (print).
- **Notifications** — confirmations, updates, cancellations.
- **Profile Settings** — update personal details and change password.

### 3. Administrator
Admins log in and land on the **admin dashboard**:
- **Dashboard** — platform KPIs + charts (registration growth, event popularity, category distribution).
- **Manage Events** — create, edit, publish/unpublish, or delete events.
- **Add/Edit Event** — a full form: title, description, category, type (Online/Offline/Hybrid), venue or
  meeting link, banner, schedule, capacity, price, rules, and status.
- **Registrations** — view all, search/filter, approve/reject, check participants in, and **export to CSV**.
- **Manage Users** — search users, promote/demote admins, block/unblock accounts.
- **Categories** — create and manage event categories.
- **Reports & Analytics** — deeper charts and breakdowns.
- **Contact Messages** — read and resolve enquiries from the contact form.

### Registration workflow (what happens on "Register")
1. User clicks **Register Now** → (logs in if needed) → confirms tickets.
2. Backend validates: event is **published**, registration window is **open**, user isn't **already registered**.
3. Seats are **atomically reserved** — if capacity is full, the user is **waitlisted** instead of registered (never overbooked).
4. A unique **registration ID**, **ticket code**, and **QR code** are generated and stored.
5. A **notification** is created and a **confirmation email** is sent (logged to console if SMTP isn't configured).
6. The ticket appears under **My Tickets**; cancelling later **releases the seat** back to the pool.

## Key Features

- **Auth & RBAC** — JWT + bcrypt, HTTP-only cookies, user/admin roles enforced on both ends.
- **Registration workflow** — atomic seat reservation (no overbooking), automatic
  **waitlisting** when full, duplicate-registration prevention, seat release on cancel.
- **Tickets** — unique registration ID + ticket code + **QR code** (encodes a verification
  token, never personal data), downloadable ticket, admin check-in.
- **Admin analytics** — registration growth, event popularity, category and status
  distributions (Recharts).
- **Security** — Helmet, CORS, rate limiting, input validation, NoSQL-injection sanitization,
  secure password reset tokens, secrets in environment variables.
- **UX** — responsive, light/dark mode, loading skeletons, empty/error states, toasts.

## Deployment

- **Frontend** → Vercel or Netlify (build: `npm run build`, output: `dist/`). Set `VITE_API_URL`.
- **Backend** → Render / Railway (start: `npm start`). Set all `.env` vars.
- **Database** → MongoDB Atlas. Add the backend host IP to the Atlas network allowlist.

Set the backend's `CLIENT_URL` to the deployed frontend origin so CORS and cookies work.
