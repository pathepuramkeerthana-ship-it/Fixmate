# FixMate – MERN Home Service Booking & Management System

- **Live Demonstration (Vercel):** https://fixmate-liard.vercel.app/
- **Live Backend API (Render):** https://fixmate-16k4.onrender.com
- **GitHub Repository:** https://github.com/pathepuramkeerthana-ship-it/Fixmate

---

## 1. Project Name and Description

**Project Name:** **FixMate – Home Service Booking & Management System**

FixMate is a full-stack web application built with the MERN stack (**MongoDB, Express.js, React.js, and Node.js**) to solve the everyday challenge of finding, booking, tracking, and reviewing local home service professionals.

When something breaks at home — a leaking tap, faulty fan wiring, AC cooling issue, appliance breakdown, house cleaning, or door repair — customers usually have to search manually, call multiple technicians, and guess pricing or availability. **FixMate** puts the entire workflow in one simple web app:

- **Customers** browse services, compare providers (skills, availability, ratings), book appointments, track booking progress, and leave reviews.
- **Service Providers** manage incoming requests, accept or reject jobs, and update service status step by step.
- **Admins** manage services, users, providers, bookings, and customer reviews from one control panel.

> **Honest implementation note:** FixMate is a working full-stack portfolio / internship MVP. Core end-to-end workflows (authentication, service management, booking lifecycle, role-based dashboards, reviews, ratings, and cloud deployment) are implemented and verified. Online payment processing, real-time chat, live GPS tracking, email/SMS notifications, and automated CI tests are planned future enhancements.

---

## 2. Features and Functionality

### Customer Features
- Secure registration and login (`bcryptjs` password hashing + JWT authentication)
- Browse and live-search 6 home service categories loaded from MongoDB
- Select a service provider with visible skills, availability indicator (`🟢` Available / `🔴` Unavailable), visit price, and live average star rating
- Book a service with problem description, address, preferred date (past dates blocked), and time
- Track booking status (`Pending` → `Accepted` → `In Progress` → `Completed` / `Rejected` / `Cancelled`)
- Filter bookings by status inside the Customer Dashboard
- Cancel bookings while status is `Pending` (cancellation is blocked once accepted)
- Submit **one** 1–5 star rating and review after a booking is `Completed`

### Service Provider Features
- Register as a service provider with skill details
- View incoming customer booking requests assigned to them
- Accept or Reject `Pending` bookings
- Advance job status step by step (`Accepted` → `In Progress` → `Completed`) with enforced transition validation
- View summary counts for pending, active, and completed jobs

### Admin Features
- Platform overview with live counts (customers, providers, services, total and pending bookings)
- Full service management: **Add, Edit, and Delete** home services
- View all customers and service providers
- Toggle provider availability (`Available` / `Unavailable`)
- Monitor and update platform bookings
- View and delete customer reviews

### Validations, Error Handling & Security
- Passwords hashed with `bcryptjs` (`10` salt rounds); password hashes are never returned in API responses
- JWT verified by `protect` middleware; role permissions enforced by `authorizeRoles(...)` middleware
- Public registration only allows `"customer"` or `"provider"` (blocks self-registering as `"admin"` with `400`)
- Booking ownership checked on provider updates and customer cancellations
- Booking lifecycle transitions strictly enforced (`Pending → Accepted/Rejected`, `Accepted → In Progress/Rejected`, `In Progress → Completed`; terminal states `Completed`, `Rejected`, and `Cancelled` are locked)
- Duplicate reviews blocked at both the API layer (`409`) and MongoDB layer (`unique: true` on `booking`)
- Normalized CORS allowlist restricting browser origins to `CLIENT_URL` (`https://fixmate-liard.vercel.app`) and `http://localhost:5173` without crashing on denied origins

---

## 3. Technologies Used

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React.js (`19`), Vite (`8`) | User interface, reusable components, fast dev & production build |
| **Routing** | React Router DOM (`7`) | Client-side navigation and protected routes |
| **State & API** | React Context API, Hooks, native `fetch()` | Shared auth state (`localStorage` persistence) and HTTP API calls |
| **Styling** | Custom responsive CSS | Clean desktop and mobile layout |
| **Backend** | Node.js (`20+`), Express.js (`5`) | REST API routes, validation, middleware, error handling |
| **Database** | MongoDB / MongoDB Atlas, Mongoose (`9`) | Cloud data storage, schemas, relations (`.populate()`), unique indexes |
| **Security** | `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv` | Password hashing, JWT auth, origin control, environment configuration |
| **Hosting & Tools** | Vercel, Render, MongoDB Atlas, UptimeRobot, GitHub, Code0 | Live deployment, uptime monitoring, version control, AI-assisted review |

---

## 4. Application Architecture

```mermaid
flowchart TD
  UI[React + Vite + React Router] --> CTX[AuthContext + Local State]
  CTX --> FETCH[Native fetch with Bearer JWT]
  FETCH --> API[Express REST API on Render]
  API --> CORS[Normalized CORS Allowlist]
  CORS --> AUTH[protect & authorizeRoles Middleware]
  AUTH --> ROUTES[Express Route Handlers]
  ROUTES --> MODEL[Mongoose Models]
  MODEL --> DB[(MongoDB Atlas)]
```

### Request Lifecycle
1. User interacts with a React page or dashboard component.
2. React reads the JWT from `AuthContext` and sends a request via `fetch()` with `Authorization: Bearer <token>`.
3. Express checks CORS and parses the JSON request body.
4. Protected routes verify the JWT (`protect`) and user role (`authorizeRoles`).
5. Route handlers validate inputs, ownership, and status transitions, then run Mongoose operations.
6. MongoDB stores or returns documents (using `.populate()` to resolve user and service names).
7. Express returns JSON with proper HTTP status codes, and React updates the UI.

### Project Structure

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
│   │   ├── context/AuthContext.jsx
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
│   ├── middleware/authMiddleware.js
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
├── docs/
│   └── screenshots/                # Code0 (CodeZero) session screenshots
│       ├── code0-task1-booking-lifecycle.jpg
│       ├── code0-task2-auth-security.jpg
│       ├── code0-task3-cors-fix.jpg
│       ├── code0-task4-review-integrity.jpg
│       └── code0-task5-auth-booking-ux.jpg
├── .gitignore
└── README.md
```

### Database Collections
- **User:** `name`, `email` (unique), `password` (bcrypt hash), `role` (`customer`, `provider`, `admin`), `skills`, `experience`, `pricePerVisit`, `isAvailable`, timestamps.
- **Service:** `icon`, `title` (unique), `description`, `price` (`min: 0`), timestamps.
- **Booking:** `customer` (User ref), `provider` (User ref, nullable), `service` (Service ref), `problem`, `address`, `date`, `time`, `status`, timestamps.
- **Review:** `booking` (Booking ref, unique), `customer` (User ref), `provider` (User ref, nullable), `service` (Service ref), `rating` (`1`–`5`), `comment`, timestamps.

### Main API Overview

Root health check: `GET /` → `{ "message": "FixMate server is running!" }`

All API endpoints below are prefixed with `/api`:

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register customer or provider *(blocks `admin`)* |
| `POST` | `/auth/login` | Public | Log in and return JWT + safe user object |
| `GET` | `/auth/me` | Authenticated | Return current logged-in user |
| `GET` | `/services` | Public | List all services |
| `GET` | `/services/:id` | Public | Get one service by ID |
| `POST` | `/services` | Admin | Create a new service |
| `PUT` | `/services/:id` | Admin | Edit an existing service |
| `DELETE` | `/services/:id` | Admin | Delete a service |
| `GET` | `/providers` | Public | List providers with average rating & review count |
| `POST` | `/bookings` | Customer | Create a new booking (`Pending`) |
| `GET` | `/bookings/my` | Authenticated | List bookings scoped to user role |
| `PUT` | `/bookings/:id/status` | Provider / Admin | Update booking status (validated transitions) |
| `DELETE` | `/bookings/:id` | Customer / Admin | Cancel a `Pending` booking |
| `GET` | `/reviews` | Public | List all reviews |
| `GET` | `/reviews/my` | Authenticated | List logged-in customer's reviews |
| `POST` | `/reviews` | Customer | Submit a review for own `Completed` booking |
| `DELETE` | `/reviews/:id` | Admin | Delete a review |
| `GET` | `/admin/overview` | Admin | Platform counts, users, services, bookings |
| `PUT` | `/admin/providers/:id/availability` | Admin | Toggle provider availability |

---

## 5. Setup and Installation Instructions

### Prerequisites
- **Node.js** 20+ *(verified on v26.15.1)*
- **npm** 10+ *(verified on v11.21.3)*
- **MongoDB** 7+ locally, or a free **MongoDB Atlas** cluster

### Step 1: Clone the repository
```bash
git clone https://github.com/pathepuramkeerthana-ship-it/Fixmate.git
cd Fixmate
```

### Step 2: Install backend dependencies and configure environment
```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set your values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fixmate
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Seed the 6 starter services, 3 demo providers, and 1 demo admin account (`seed.js` is idempotent and will not delete existing data):
```bash
node seed.js
```

### Step 3: Install frontend dependencies
Open a second terminal from the project root:
```bash
cd client
npm install
```

*(Optional)* Only needed when pointing to a custom deployed backend:
```env
VITE_API_URL=http://localhost:5000/api
```
Locally, `client/src/api.js` automatically connects to `http://<current-hostname>:5000/api`.

---

## 6. Instructions to Run the Application

### Option A: Use the Live Deployed Application (No setup required)
- **Frontend:** https://fixmate-liard.vercel.app/
- **Backend API:** https://fixmate-16k4.onrender.com

### Option B: Run Locally
1. **Terminal 1 (Backend):**
   ```bash
   cd server
   npm run dev
   ```
   Runs at `http://localhost:5000` *(uses `node --watch server.js`; use `npm start` for production)*.
2. **Terminal 2 (Frontend):**
   ```bash
   cd client
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.
3. **Optional — Test on phone over the same Wi-Fi:**
   ```bash
   cd client
   npm run dev -- --host
   ```
   Open the `Network:` URL printed by Vite on your phone.
4. **Optional — Production frontend build check:**
   ```bash
   cd client
   npm run build
   ```

### Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@fixmate.demo` | `admin123` |
| **Provider (Plumbing)** | `ravi@fixmate.demo` | `provider123` |
| **Provider (Electrical)** | `anita@fixmate.demo` | `provider123` |
| **Provider (AC / Appliance)** | `vikram@fixmate.demo` | `provider123` |
| **Customer** | Register any new account on `/register` | Your chosen password |

*(These are demo/evaluation credentials only — rotate or remove them before any commercial production use.)*

---

## 7. Screenshots or a Short Demonstration

Explore the full live application directly here:
- **Live App:** https://fixmate-liard.vercel.app/
- **Live API Health Check:** https://fixmate-16k4.onrender.com/
- **Live Services JSON:** https://fixmate-16k4.onrender.com/api/services

### Quick 5-Step Demonstration Walkthrough
1. **Browse & Search (`/`):** Open the home page, search for `Plumbing` or `AC`, and view live services fetched from MongoDB Atlas.
2. **Book as Customer (`/register` → `/book/:serviceId`):** Register a customer account, click **Book Now** on Plumbing, choose **Ravi Kumar** (`🟢` available + live rating pill), enter details, and submit.
3. **Track & Filter (`/dashboard`):** Confirm the booking appears as `Pending` with status filter pills and a **Cancel Booking** button.
4. **Fulfill as Provider (`/login` → `/dashboard`):** Log in as `ravi@fixmate.demo` / `provider123`, then move the booking through **`Accepted` → `In Progress` → `Completed`**.
5. **Review & Admin Overview:** Log back in as the customer to submit a **1–5 star review** (updates Ravi's rating pill live!), then log in as `admin@fixmate.demo` / `admin123` to manage services, users, bookings, and reviews.

### Code0 (CodeZero) Screenshots
All 5 captured Code0 session screenshots are stored in [`docs/screenshots/`](./docs/screenshots/) and embedded below alongside their matching tasks in **Section 9**:
- [`code0-task1-booking-lifecycle.jpg`](./docs/screenshots/code0-task1-booking-lifecycle.jpg) — Booking status lifecycle & edge-case analysis
- [`code0-task2-auth-security.jpg`](./docs/screenshots/code0-task2-auth-security.jpg) — Authentication & RBAC security audit summary
- [`code0-task3-cors-fix.jpg`](./docs/screenshots/code0-task3-cors-fix.jpg) — Production CORS restriction fix & push
- [`code0-task4-review-integrity.jpg`](./docs/screenshots/code0-task4-review-integrity.jpg) — Review integrity & duplicate prevention analysis
- [`code0-task5-auth-booking-ux.jpg`](./docs/screenshots/code0-task5-auth-booking-ux.jpg) — Auth persistence & provider availability UX review

---

## 8. AI Development Experience – How I Used Code0

During the engineering review, security hardening, and polish stage of FixMate, I used the **Code0 VS Code Extension** (`frigga.code0`) directly inside VS Code to analyze my codebase, catch edge cases, suggest security/UX improvements, and plan verification tests.

Rather than blindly accepting AI output, I **independently verified** every analysis and code change against the actual source files, local builds, and live deployed Render/Vercel endpoints. This caught a real production CORS bug right after deployment, proving why manual testing and verification are essential when working with AI coding tools.

---

## 9. Specific Tasks Where I Used Code0 (5 Tasks)

### Task 1: Booking Lifecycle & Status Edge Cases (`server/routes/bookingRoutes.js`, `server/models/Booking.js`)
- **How Code0 helped:** Analyzed the booking status rules and caught a real gap — `PUT /api/bookings/:id/status` checked whether the *new* status was allowed, but did not check the *current* status. Via direct API calls, a provider could jump straight from `Pending` to `Completed` or overwrite a `Cancelled` booking.
- **What I independently verified:** Traced `DELETE /api/bookings/:id` line by line to confirm customer cancellation is blocked once status leaves `Pending`, and confirmed `PUT /api/bookings/:id/status` lacked transition validation.
- **Final outcome:** Added an `allowedTransitions` map in `server/routes/bookingRoutes.js` so invalid jumps and edits to `Completed`, `Rejected`, or `Cancelled` bookings are rejected with `400`.

![Code0 Task 1 - Booking Lifecycle & Status Edge Cases](./docs/screenshots/code0-task1-booking-lifecycle.jpg)

### Task 2: Authentication & Role-Based Security Audit (`server/middleware/authMiddleware.js`, `server/routes/authRoutes.js`)
- **How Code0 helped:** Walked through JWT verification (`protect`), role checks (`authorizeRoles`), `bcryptjs` hashing, and registration role restrictions to verify a customer could never register as an `admin`.
- **What I independently verified:** Tested live `GET /api/auth/me`, `GET /api/admin/overview`, and `POST /api/reviews` without a token — all returned **`401`**. Verified `formatUser()` never exposes password hashes and `/register` rejects `"admin"` with `400`.
- **Final outcome:** Confirmed authentication and RBAC logic had no privilege-escalation gaps.

![Code0 Task 2 - Authentication & RBAC Security Audit](./docs/screenshots/code0-task2-auth-security.jpg)

### Task 3: Production CORS Restriction (`server/server.js`)
- **How Code0 helped:** Replaced open `app.use(cors())` with an explicit origin allowlist (`process.env.CLIENT_URL` + `http://localhost:5173`) while permitting no-origin requests (`curl`, mobile clients, UptimeRobot) — commit `1cd1fa4`.
- **What I independently verified:** Tested the live Render API with `curl` after auto-redeploy and **caught a real production bug** — requests with `Origin: https://fixmate-liard.vercel.app` returned **`500 Internal Server Error`** because exact string matching failed against a trailing-slash/protocol mismatch and threw an unhandled error.
- **Final outcome:** Updated `server/server.js` to normalize origins (trim + strip trailing slashes), allow `https://fixmate-liard.vercel.app` cleanly, and return `callback(null, false)` instead of throwing `500`. Re-verified live: Vercel origin now returns `200 OK` with `access-control-allow-origin: https://fixmate-liard.vercel.app`, while unknown origins receive no CORS allow header.

![Code0 Task 3 - Production CORS Restriction](./docs/screenshots/code0-task3-cors-fix.jpg)

### Task 4: Review Integrity & Provider Rating Calculation (`server/models/Review.js`, `server/routes/reviewRoutes.js`, `server/routes/providerRoutes.js`)
- **How Code0 helped:** Documented the 5 defense layers preventing fake or duplicate reviews (frontend gating, `Completed` status check, ownership check, API duplicate lookup, and MongoDB `unique: true` constraint) and suggested 4 valid/invalid test cases.
- **What I independently verified:** Verified unauthenticated `POST /api/reviews` returns `401`, checked public `/api/providers` and `/api/reviews` responses, and confirmed `CustomerDashboard.jsx` renders **Leave a Review** only when `booking.status === "Completed" && !existingReview`.
- **Final outcome:** Confirmed duplicate protection and live rating aggregation (`averageRating` rounded to 1 decimal, `reviewCount`) work accurately.

![Code0 Task 4 - Review Integrity & Provider Rating Analysis](./docs/screenshots/code0-task4-review-integrity.jpg)

### Task 5: Frontend Auth Persistence & Booking UX (`client/src/context/AuthContext.jsx`, `client/src/pages/BookService.jsx`)
- **How Code0 helped:** Explained how `localStorage` (`fixmate_token`, `fixmate_user`) preserves sessions across refreshes and identified that `User.isAvailable` was returned by the API but never displayed in the booking form.
- **What I independently verified:** Confirmed `isAvailable` exists on `User.js`, reviewed the minimal edit in `BookService.jsx`, and verified `npm run build` passed with zero errors.
- **Final outcome:** Added a live availability indicator (`🟢` / `🔴`) beside each provider's name in `BookService.jsx` (commit `5c5ac86`).

![Code0 Task 5 - Frontend Auth Persistence & Booking UX](./docs/screenshots/code0-task5-auth-booking-ux.jpg)

---

## Testing Summary & Known Limitations

### Testing Performed
- **Auth & RBAC:** `401` on protected routes without token; `400` on self-registering as `admin`; `401` on wrong password; `403` when customers/providers attempt admin-only routes; verified `bcryptjs` hashes stored in MongoDB.
- **Bookings & Lifecycle:** Verified creating `Pending` bookings, role-scoped `/api/bookings/my`, blocking customer cancellation after acceptance, and enforcing valid status transitions.
- **Reviews & Ratings:** Verified `400` on `Pending` booking reviews, `201` on `Completed` booking reviews, `409` on duplicate reviews, live `averageRating` updates, and admin review deletion.
- **Deployment & CORS:** Verified Vite production build passes cleanly, Vercel SPA refreshes return `200`, Render connects to MongoDB Atlas cleanly, allowed origin returns `access-control-allow-origin`, and unknown origins are denied without `500` errors.

### Known Limitations & Future Enhancements
- No automated unit/integration test suite (Jest/Supertest or Vitest) yet.
- No online payment gateway (prices are display-only estimates).
- No real-time chat, live GPS technician tracking, or email/SMS notifications.
- No forgot-password reset flow or cloud image upload storage (e.g., Cloudinary).
- JWT is stored in `localStorage` for MVP simplicity; migrating to `HttpOnly; Secure; SameSite` cookies with CSRF protection and rate limiting is recommended before commercial production use.
- Render free tier sleeps after inactivity if the UptimeRobot monitor is paused or disabled.

---

## Author & Links

- **Author:** Pathepuram Keerthana
- **GitHub Repository:** https://github.com/pathepuramkeerthana-ship-it/Fixmate
- **Live Demo (Vercel):** https://fixmate-liard.vercel.app/
- **Backend API (Render):** https://fixmate-16k4.onrender.com
- **License:** MIT *(add a `LICENSE` file if distributing under MIT)*
