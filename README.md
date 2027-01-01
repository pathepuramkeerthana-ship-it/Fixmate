# FixMate – MERN Home Service Booking & Management System

FixMate is a full-stack home-service booking and management system built with **React, Vite, React Router, Context API, native `fetch`, Node.js, Express, MongoDB, and Mongoose**.

It includes role-based authentication (**Customer, Service Provider, Admin**), live home service browsing and search, provider selection with availability indicators and star ratings, service booking with enforced lifecycle transitions, status filtering, booking cancellation, completed-job reviews and ratings, idempotent seed data, responsive dashboards, and a live cloud deployment.

- **Live Frontend (Vercel):** https://fixmate-liard.vercel.app/
- **Live Backend API (Render):** https://fixmate-16k4.onrender.com
- **GitHub Repository:** https://github.com/pathepuramkeerthana-ship-it/Fixmate

> **Honest implementation note:** This is a runnable full-stack portfolio / internship MVP, not a production-certified Urban Company clone. Core end-to-end workflows (authentication, service management, booking lifecycle, role-based dashboards, reviews, ratings, and deployment) are implemented and verified. Online payment processing, real-time chat, live GPS tracking, email/SMS notifications, image uploads, forgot-password reset, and an exhaustive automated test suite are integration points / future work.

## 1. Requirements

- Node.js 20+ *(developed and verified on Node.js 26.15.1)*
- npm 10+ *(verified on npm 11.21.3)*
- MongoDB 7+ running locally *(verified on MongoDB Server 9.0)*, or a **MongoDB Atlas** connection string

## 2. Project structure

```text
Internship_task/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboards/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── CustomerDashboard.jsx
│   │   │   │   └── ProviderDashboard.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── ServiceCard.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookService.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vercel.json                 # SPA rewrite rule for page refreshes
├── server/                         # Node.js + Express backend
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Review.js
│   │   ├── Service.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── providerRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── serviceRoutes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── .gitignore
├── FIXMATE_DOCUMENTATION.md
└── README.md
```

## 3. Install and run

Open **two terminals** from the project root (`Internship_task/`).

### Terminal 1 – Backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fixmate
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Make sure MongoDB is running (locally or via Atlas), then seed starter services and demo accounts:

```bash
node seed.js
npm run dev
```

Backend health check: http://localhost:5000/

*(Note: `npm run dev` uses Node's built-in `node --watch server.js`; `npm start` runs `node server.js` for production.)*

### Terminal 2 – Frontend

```bash
cd client
npm install
```

*(Optional)* For a custom deployed backend, set `VITE_API_URL` in your hosting environment (or `client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

Locally, `client/src/api.js` automatically falls back to `http://<current-hostname>:5000/api`, so both `localhost` on your PC and your local Wi-Fi IP on your phone work out of the box.

Run:

```bash
npm run dev
```

Open http://localhost:5173

*(To test on a phone over the same Wi-Fi, run `npm run dev -- --host` inside `client/`.)*

## 4. Demo accounts

After `node seed.js`:

| Role | Email | Password | Skills / Specialty |
|---|---|---|---|
| **Admin** | `admin@fixmate.demo` | `admin123` | Platform management |
| **Service Provider** | `ravi@fixmate.demo` | `provider123` | Plumbing, Pipe Repair, Bathroom Fittings |
| **Service Provider** | `anita@fixmate.demo` | `provider123` | Electrical Services, Wiring, Fans & Lights |
| **Service Provider** | `vikram@fixmate.demo` | `provider123` | AC Repair, Appliance Repair, Home Cleaning, Carpentry |
| **Customer** | *(Register on `/register`)* | *(Your chosen password)* | Books services & leaves reviews |

These are demo/development credentials for evaluation and testing. Change or remove them before any real commercial deployment.

## 5. Main features

### Customer
- Register and log in securely
- Browse and search live home services loaded from MongoDB
- View available service providers with skills, availability indicator (`🟢` / `🔴`), visit price, and live average star rating
- Book a service with problem description, address, preferred date (past dates blocked), and time
- Track booking status (`Pending` → `Accepted` → `In Progress` → `Completed` / `Rejected` / `Cancelled`)
- Filter bookings by status in the Customer Dashboard
- Cancel own bookings while status is `Pending` (cancellation blocked after acceptance)
- Submit one 1–5 star rating and review per `Completed` booking

### Service Provider
- Register as a service provider with main skill details
- View incoming customer booking requests assigned to them
- Accept or Reject `Pending` bookings
- Move accepted jobs forward through `In Progress` and `Completed`
- View summary counts for pending, active, and completed jobs

### Admin
- View platform overview summary (customers, providers, services, total & pending bookings)
- Add, edit, and delete home service categories
- View all customers and service providers
- Toggle provider availability (`Available` / `Unavailable`)
- Monitor and update all platform bookings
- View and delete customer reviews

## 6. Architecture

```mermaid
flowchart TD
  UI[React + Vite + React Router] --> CTX[AuthContext + Local State]
  CTX --> FETCH[Native fetch with Bearer JWT]
  FETCH --> API[Express REST API]
  API --> CORS[Normalized CORS Allowlist]
  CORS --> AUTH[protect & authorizeRoles Middleware]
  AUTH --> ROUTES[Express Route Handlers]
  ROUTES --> MODEL[Mongoose Models]
  MODEL --> DB[(MongoDB / Atlas)]
```

### Request lifecycle
1. User interacts with a React page or dashboard component (e.g., submitting a booking or updating status).
2. React reads the JWT token from `AuthContext` and sends an HTTP request using `fetch()` with `Authorization: Bearer <token>`.
3. Express runs the request through the normalized CORS check and JSON body parser.
4. Protected routes run `protect` (verifies JWT signature & user existence) and `authorizeRoles(...)` (verifies role permission).
5. The route handler validates inputs, ownership, and lifecycle transition rules, then calls Mongoose model operations.
6. Mongoose reads or writes documents in MongoDB (using `.populate()` where human-readable user/service names are needed).
7. Express returns a JSON response (with appropriate HTTP status codes), and React updates component state to render the new UI.

## 7. Database collections

- **User** – `name`, `email` (unique, lowercase), `password` (bcrypt hash), `role` (`customer`, `provider`, `admin`), `skills`, `experience`, `pricePerVisit`, `isAvailable`, timestamps.
- **Service** – `icon`, `title` (unique), `description`, `price` (min `0`), timestamps.
- **Booking** – `customer` (User ref), `provider` (User ref, nullable), `service` (Service ref), `problem`, `address`, `date`, `time`, `status` (`Pending`, `Accepted`, `In Progress`, `Completed`, `Rejected`, `Cancelled`), timestamps.
- **Review** – `booking` (Booking ref, unique), `customer` (User ref), `provider` (User ref, nullable), `service` (Service ref), `rating` (`1`–`5`), `comment`, timestamps.

`User`, `Service`, `Booking`, and `Review` are separate collections because each has its own lifecycle and access rules: services can be independently edited or deleted by admins, bookings link a customer, provider, and service while tracking status history, and reviews are linked via a unique `booking` reference so MongoDB itself enforces a strict one-review-per-booking rule.

## 8. API overview

Root health check: `GET /` → `{ "message": "FixMate server is running!" }`

All API routes below are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer or provider *(blocks `admin`)* |
| POST | `/auth/login` | Public | Log in and return JWT token + safe user object |
| GET | `/auth/me` | Authenticated | Return current logged-in user |
| GET | `/services` | Public | List all home services |
| GET | `/services/:id` | Public | Get details for one service |
| POST | `/services` | Admin | Create a new service |
| PUT | `/services/:id` | Admin | Update an existing service |
| DELETE | `/services/:id` | Admin | Delete a service |
| GET | `/providers` | Public | List providers with computed `averageRating` & `reviewCount` *(supports `?skill=`)* |
| POST | `/bookings` | Customer | Create a new booking (`Pending`) |
| GET | `/bookings/my` | Authenticated | List bookings scoped to user role (all for Admin) |
| PUT | `/bookings/:id/status` | Provider / Admin | Update booking status (enforces valid transitions) |
| DELETE | `/bookings/:id` | Customer / Admin | Cancel booking (customer allowed only while `Pending`) |
| GET | `/reviews` | Public | List all reviews (populated with names & service) |
| GET | `/reviews/my` | Authenticated | List reviews written by logged-in customer |
| POST | `/reviews` | Customer | Submit a review for own `Completed` booking |
| DELETE | `/reviews/:id` | Admin | Delete a review |
| GET | `/admin/overview` | Admin | Platform counts, users, services, and bookings |
| PUT | `/admin/providers/:id/availability` | Admin | Toggle a provider's `isAvailable` status |

### Example login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "ravi@fixmate.demo",
  "password": "provider123"
}
```

The server verifies the password with `bcryptjs` and returns a signed JWT (`7d` expiry) alongside the safe user object. Password hashes are never returned in any API response.

## 9. Authentication and security notes

- Passwords are hashed using **`bcryptjs`** (`10` salt rounds) before saving to MongoDB.
- Authentication uses **JWT (`jsonwebtoken`)** stored in `localStorage` (`fixmate_token`, `fixmate_user`) and sent via the `Authorization: Bearer <token>` header.
- Backend `protect` middleware verifies token signature and confirms the user account still exists before attaching `req.user` (with `-password` projection).
- Backend `authorizeRoles(...)` middleware restricts sensitive endpoints to permitted roles (`customer`, `provider`, `admin`).
- Public registration (`POST /api/auth/register`) explicitly permits only `"customer"` or `"provider"` — attempts to self-register as `"admin"` are rejected with `400`.
- Booking creation always derives `customer` from `req.user._id` rather than trusting client input.
- Provider status updates verify booking ownership (`booking.provider === req.user._id`) and enforce allowed transitions (`Pending → Accepted/Rejected`, `Accepted → In Progress/Rejected`, `In Progress → Completed`; terminal states `Completed`, `Rejected`, and `Cancelled` are locked).
- Duplicate reviews are blocked at **both** the API layer (`Review.findOne` → `409`) and the database layer (`unique: true` on `booking`).
- CORS uses a normalized origin allowlist (`process.env.CLIENT_URL`, `https://fixmate-liard.vercel.app`, and `http://localhost:5173`), allowing no-origin requests (such as `curl`, mobile clients, and UptimeRobot) while denying unexpected browser origins cleanly without throwing a `500` error.
- **Production hardening note:** Storing JWTs in `localStorage` is simple for a portfolio MVP, but moving to `HttpOnly; Secure; SameSite` cookies with CSRF protection, rate limiting, audit logging, and password rotation (after sharing any demo secrets) is recommended before commercial production use.

## 10. Frontend concepts demonstrated

- Functional React components and hooks (`useState`, `useEffect`, `useContext`)
- React Router v7 client-side routing (`BrowserRouter`, `Routes`, `Route`, `Link`, `useParams`, `useNavigate`)
- Protected route wrapper (`ProtectedRoute.jsx`) with optional role checks
- React Context API (`AuthContext.jsx`) for shared login state and refresh persistence via `localStorage`
- Dynamic API base URL configuration (`client/src/api.js`) supporting Vercel (`VITE_API_URL`), `localhost`, and LAN Wi-Fi phone testing
- Reusable UI components (`Navbar`, `ServiceCard`, `Footer`)
- Live search filtering on services and status-pill filtering on customer bookings
- Role-based conditional dashboard rendering (`CustomerDashboard`, `ProviderDashboard`, `AdminDashboard`)

## 11. Seed data

Running `node seed.js` inside `server/` connects to `MONGO_URI` and seeds:
- **6 home services:** Electrical Services, Plumbing, AC Repair, Home Cleaning, Appliance Repair, Carpentry
- **3 demo service providers:** Ravi Kumar, Anita Sharma, Vikram Rao (`provider123`)
- **1 demo admin account:** FixMate Admin (`admin123`)

**Safety:** `seed.js` uses `updateOne(..., { $setOnInsert: ... }, { upsert: true })`, so it is **idempotent** — re-running it will **not** delete existing bookings or overwrite edited data.

## 12. Testing

An automated test suite (e.g., Jest/Supertest or Vitest/React Testing Library) is not yet configured in this MVP. Major API workflows, security rules, and production build checks were verified manually and via live/local HTTP smoke tests.

### Verified API & security checks
- Unauthenticated `GET /api/auth/me`, `GET /api/admin/overview`, and `POST /api/reviews` return **`401`**.
- Self-registration with `role: "admin"` returns **`400`**.
- Wrong login password returns **`401`**; valid login returns JWT and excludes `password`.
- Stored password in MongoDB is a `bcryptjs` hash (`$2b$10$...`).
- Customer attempting `POST /api/services` returns **`403`**; provider attempting `GET /api/admin/overview` returns **`403`**.
- Admin service CRUD (`POST` → `PUT` → `DELETE`) succeeds cleanly.
- Reviewing a `Pending` booking returns **`400`**; reviewing a `Completed` booking returns **`201`**; duplicate review returns **`409`**; provider `averageRating` and `reviewCount` update immediately.
- Frontend production build (`npm run build`) completes cleanly with zero errors.
- Live Vercel routes (`/`, `/login`, `/dashboard`) return **`200`** on direct refresh via `client/vercel.json`.

### Manual verification checklist
1. Register a **Customer** account and confirm login persists after browser refresh (`F5`).
2. Browse and search live services on `/`.
3. Click **Book Now** on a service, select a provider (check `🟢`/`🔴` availability and rating pill), enter problem/address/date/time, and submit.
4. Confirm the booking appears on Customer Dashboard as **`Pending`**.
5. Log in as the assigned **Provider** (`ravi@fixmate.demo` / `provider123`) and move the booking through **`Accepted` → `In Progress` → `Completed`**.
6. Log back in as the **Customer**, confirm cancellation is unavailable once accepted, and submit a 5-star review on the `Completed` booking.
7. Confirm the provider's average rating pill updates on the Booking page.
8. Log in as **Admin** (`admin@fixmate.demo` / `admin123`) and test adding/editing/deleting a service, toggling provider availability, viewing bookings, and deleting a review.
9. Confirm all data persists in MongoDB Atlas / Compass after refresh.

## 13. Environment variables

### Backend (`server/.env` / Render Environment)

| Variable | Description |
|---|---|
| `PORT` | Express server port *(default `5000` locally; set automatically by Render)* |
| `MONGO_URI` | MongoDB local or Atlas connection string (ending in `/fixmate`) |
| `JWT_SECRET` | Long random secret used to sign and verify JWT tokens |
| `CLIENT_URL` | Allowed frontend origin (e.g., `http://localhost:5173` or `https://fixmate-liard.vercel.app`) |

### Frontend (`client/.env` / Vercel Environment)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL ending with `/api` (e.g., `https://fixmate-16k4.onrender.com/api`) |

## 14. Known limitations and future enhancements

Not included as production integrations in this version:
- Online payment gateway and payment reconciliation (prices are display-only estimates)
- Real-time chat between customer and provider
- Live GPS technician tracking
- Email / SMS booking notifications and forgot-password flow
- Image upload storage (e.g., Cloudinary) for service photos and user avatars
- Automated CI test suite (Jest/Supertest + Vitest/React Testing Library)
- Production rate limiting, HttpOnly cookie + CSRF migration, and audit logging

Recommended future work:
- Razorpay / Stripe payment integration
- Socket.IO real-time status notifications and chat
- Map-based technician discovery and live arrival tracking
- Email/SMS reminders and password reset via Nodemailer/Resend
- Automated unit and integration tests with GitHub Actions CI
- Advanced admin analytics charts and booking exports

## 15. Deployment outline

FixMate is deployed live across free-tier cloud platforms:
- **Frontend:** Vercel — Root Directory `client`, Build `npm run build`, Output `dist`, SPA rewrites via `client/vercel.json`, `VITE_API_URL=https://fixmate-16k4.onrender.com/api`
- **Backend:** Render — Root Directory `server`, Build `npm install`, Start `npm start`, Environment Variables `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
- **Database:** MongoDB Atlas (`M0` free cluster, database `/fixmate`, network access configured for cloud deployment)
- **Monitoring:** UptimeRobot HTTP monitor pinging `https://fixmate-16k4.onrender.com/` every 5 minutes to minimize Render free-tier cold-start sleep delays

Never commit `.env` files or real credentials to GitHub.

## 16. AI development experience (Code0)

During the review, security hardening, and polish phase of FixMate, the **Code0 VS Code Extension** (`frigga.code0`) was used across 5 specific engineering tasks, with every finding independently checked:

### 1. Booking Lifecycle & Status Edge Cases (`server/routes/bookingRoutes.js`, `server/models/Booking.js`)
- **How Code0 helped:** Analyzed booking status rules and caught a real gap — `PUT /api/bookings/:id/status` validated the *new* status value, but did not validate the *current* status. Via direct API calls, a provider could jump from `Pending` straight to `Completed` or modify a `Cancelled` booking.
- **What I independently verified:** Verified `DELETE /api/bookings/:id` blocked customer cancellation after `Pending` and confirmed `PUT /api/bookings/:id/status` had no transition guard.
- **Final outcome:** Added an `allowedTransitions` map enforcing valid lifecycle moves and returning `400` on invalid jumps or edits to terminal states (`Completed`, `Rejected`, `Cancelled`).

### 2. Authentication & Role-Based Security Audit (`server/middleware/authMiddleware.js`, `server/routes/authRoutes.js`)
- **How Code0 helped:** Traced `protect` (JWT validation), `authorizeRoles` (RBAC checks), `bcryptjs` password hashing, and registration role validation line by line.
- **What I independently verified:** Tested live `GET /api/auth/me`, `GET /api/admin/overview`, and `POST /api/reviews` without tokens (all returned `401`) and confirmed `formatUser()` never exposes password hashes.
- **Final outcome:** Confirmed no privilege-escalation gaps exist in registration or protected routes.

### 3. Production CORS Restriction (`server/server.js`)
- **How Code0 helped:** Replaced open `app.use(cors())` with an explicit origin allowlist (`process.env.CLIENT_URL` + `http://localhost:5173`) and a no-origin fallback (commit `1cd1fa4`).
- **What I independently verified:** Tested the live Render endpoint with `curl` after auto-redeploy and **caught a real production bug** — requests with `Origin: https://fixmate-liard.vercel.app` returned `500 Internal Server Error` because exact string matching failed against a trailing-slash/protocol mismatch and threw an unhandled error.
- **Final outcome:** Fixed `server/server.js` to normalize origins (trim + strip trailing slashes), include `https://fixmate-liard.vercel.app` cleanly, and return `callback(null, false)` instead of throwing a `500` crash.

### 4. Review Integrity & Provider Rating Calculation (`server/models/Review.js`, `server/routes/reviewRoutes.js`, `server/routes/providerRoutes.js`)
- **How Code0 helped:** Mapped the 5 defense layers preventing fake/duplicate reviews (UI gating, `Completed` status check, ownership check, API lookup, MongoDB unique index) and outlined 4 valid/invalid test cases.
- **What I independently verified:** Verified unauthenticated `POST /api/reviews` returns `401`, checked public `/api/providers` and `/api/reviews` responses, and confirmed `CustomerDashboard.jsx` renders **Leave a Review** only when `booking.status === "Completed" && !existingReview`.
- **Final outcome:** Confirmed live average rating aggregation (`averageRating`, `reviewCount`) and duplicate protection work correctly.

### 5. Frontend Auth Persistence & Booking UX (`client/src/context/AuthContext.jsx`, `client/src/pages/BookService.jsx`)
- **How Code0 helped:** Explained how `localStorage` (`fixmate_token`, `fixmate_user`) preserves sessions across refreshes and noticed `User.isAvailable` was returned by the API without being shown in the booking UI.
- **What I independently verified:** Checked `isAvailable` on `User.js`, reviewed the minimal edit in `BookService.jsx`, and verified `npm run build` passed cleanly.
- **Final outcome:** Added a live availability badge (`🟢` / `🔴`) beside each provider's name in `BookService.jsx` (commit `5c5ac86`).

## 17. Author and license

- **Author:** Pathepuram Keerthana
- **GitHub Repository:** https://github.com/pathepuramkeerthana-ship-it/Fixmate
- **Live Demo:** https://fixmate-liard.vercel.app/
- **License:** **MIT** *(add a `LICENSE` file if you choose to distribute under MIT)*

---
Built as an educational full-stack portfolio project. Review and understand the code before presenting it as your own work.
