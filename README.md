# FixMate – Home Service Booking & Management System (MERN Stack)

FixMate is a full-stack home-service booking and management web application built with **MongoDB, Express.js, React.js (Vite), and Node.js**. It solves the everyday hassle of finding, booking, tracking, and reviewing local home service professionals (electricians, plumbers, AC technicians, cleaners, appliance repairers, and carpenters) through one clean platform.

## Live Demo
- **Frontend (Vercel):** https://fixmate-liard.vercel.app/
- **Backend API (Render):** https://fixmate-16k4.onrender.com
- **Database:** MongoDB Atlas (free M0 cloud cluster)
- **Uptime Monitoring:** UptimeRobot pings the Render root endpoint every 5 minutes to reduce cold-start delays.

## Demo Login Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@fixmate.demo` | `admin123` |
| **Provider (Plumbing)** | `ravi@fixmate.demo` | `provider123` |
| **Provider (Electrical)** | `anita@fixmate.demo` | `provider123` |
| **Provider (AC / Appliance)** | `vikram@fixmate.demo` | `provider123` |
| **Customer** | Sign up on `/register` | Your chosen password |

## Features by Role

### Customer
- Register and log in securely (JWT + `bcryptjs` password hashing)
- Browse and search live home services loaded from MongoDB
- View available providers with skills, availability indicator (`🟢` / `🔴`), and average star ratings
- Book a service with problem details, address, preferred date (past dates blocked), and time
- Track booking status (`Pending` → `Accepted` → `In Progress` → `Completed`)
- Filter bookings by status and cancel `Pending` bookings (blocked once accepted)
- Submit a 1–5 star rating and review after a booking is `Completed` (once per booking)

### Service Provider
- Register as a provider with skills
- View incoming customer booking requests assigned to them
- Accept or Reject `Pending` bookings
- Move accepted jobs to `In Progress` and then `Completed` (enforced lifecycle transitions)

### Admin
- Dedicated Admin Dashboard with live summary counts
- Add, edit, and delete home services
- View all customers and providers and toggle provider availability
- Monitor and update all platform bookings
- View and delete customer reviews

## Technologies Used
- **Frontend:** React.js, Vite, React Router DOM, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs` password hashing, role-based middleware, restricted CORS
- **Deployment:** Vercel (frontend), Render (backend), MongoDB Atlas (database), GitHub (source control)

## Application Architecture

```text
User Browser / Mobile Phone
        │
        ▼
React + Vite Frontend (Vercel)
  - AuthContext (JWT in localStorage)
  - ProtectedRoute + Role-based Dashboards
        │  HTTPS JSON API calls (VITE_API_URL)
        ▼
Node.js + Express REST API (Render)
  - Restricted CORS (CLIENT_URL + localhost:5173)
  - protect & authorizeRoles middleware
  - Mongoose models & input validation
        │
        ▼
MongoDB Atlas Cloud Database
  - users  |  services  |  bookings  |  reviews
```

## Project Structure

```text
Internship_task/
├── client/                  # React + Vite frontend
│   ├── vercel.json          # SPA rewrite rule for page refreshes
│   └── src/
│       ├── api.js
│       ├── context/AuthContext.jsx
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── ServiceCard.jsx
│       │   ├── ProtectedRoute.jsx
│       │   └── dashboards/
│       │       ├── CustomerDashboard.jsx
│       │       ├── ProviderDashboard.jsx
│       │       └── AdminDashboard.jsx
│       └── pages/
│           ├── Home.jsx
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── BookService.jsx
│           └── Dashboard.jsx
├── server/                  # Node.js + Express backend
│   ├── middleware/authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   ├── Booking.js
│   │   └── Review.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── providerRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── adminRoutes.js
│   │   └── reviewRoutes.js
│   ├── seed.js
│   ├── server.js
│   └── .env.example
├── .gitignore
└── README.md
```

## Setup and Installation

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/) running locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Clone the repository
```bash
git clone https://github.com/pathepuramkeerthana-ship-it/Fixmate.git
cd Fixmate
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create `server/.env` (use `server/.env.example` as a guide):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fixmate
JWT_SECRET=your_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

Seed the 6 starter services, 3 demo providers, and 1 demo admin account:
```bash
node seed.js
```

Run the backend server:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

### 3. Frontend Setup
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

To test on a phone over the same Wi-Fi, run `npm run dev -- --host` inside `client/`.

## Main API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/` | Public | Health check (`FixMate server is running!`) |
| `POST` | `/api/auth/register` | Public | Register a customer or provider |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT token |
| `GET` | `/api/auth/me` | Protected | Get logged-in user details |
| `GET` | `/api/services` | Public | List all services |
| `GET` | `/api/services/:id` | Public | Get one service by ID |
| `POST` | `/api/services` | Admin | Add a new service |
| `PUT` | `/api/services/:id` | Admin | Edit an existing service |
| `DELETE` | `/api/services/:id` | Admin | Delete a service |
| `GET` | `/api/providers` | Public | List providers with average ratings |
| `POST` | `/api/bookings` | Customer | Create a new booking |
| `GET` | `/api/bookings/my` | Protected | List bookings for the current user's role |
| `PUT` | `/api/bookings/:id/status` | Provider / Admin | Update booking status (validated transitions) |
| `DELETE` | `/api/bookings/:id` | Customer / Admin | Cancel a `Pending` booking |
| `GET` | `/api/reviews` | Public | List all reviews |
| `GET` | `/api/reviews/my` | Protected | List logged-in customer's reviews |
| `POST` | `/api/reviews` | Customer | Submit a review for a `Completed` booking |
| `DELETE` | `/api/reviews/:id` | Admin | Delete a review |
| `GET` | `/api/admin/overview` | Admin | Fetch counts, users, services, and bookings |
| `PUT` | `/api/admin/providers/:id/availability` | Admin | Toggle provider availability |

## Testing & Verification Summary
- **Authentication & Authorization:** Verified `/api/auth/me`, `/api/admin/overview`, and `POST /api/reviews` return `401` without a token; public registration blocks `role: "admin"` (`400`); wrong passwords return `401`; passwords are stored as `bcryptjs` hashes and never returned.
- **Booking Lifecycle:** Verified creating a `Pending` booking, role-filtered retrieval via `/api/bookings/my`, blocking customer cancellation after acceptance (`400`), and enforcing valid status transitions (`Pending → Accepted/Rejected`, `Accepted → In Progress/Rejected`, `In Progress → Completed`).
- **Reviews & Ratings:** Verified reviews are blocked before `Completed` (`400`), duplicate reviews are blocked (`409` + DB unique index), provider `averageRating` and `reviewCount` update live, and admins can delete reviews.
- **Production Build & Deployment:** Verified `npm run build` passes cleanly in Vite, live Vercel routes return `200` on direct refresh (via `client/vercel.json`), and Render connects to MongoDB Atlas cleanly.

## Known Limitations
- No online payment gateway (service prices are displayed for booking reference only).
- No real-time chat or live GPS technician tracking.
- No email/SMS notifications or forgot-password flow yet.
- On Render's free tier, the backend sleeps after ~15 minutes of inactivity if an uptime monitor is not active, causing a ~30–50 second wake-up delay.

## AI Development Experience (Code0)
During the review, security hardening, and polish stage of FixMate, I used the **Code0 VS Code Extension** (`frigga.code0`) for 5 specific tasks and independently verified every finding:

### 1. Booking Lifecycle & Status Edge Cases (`server/routes/bookingRoutes.js`, `server/models/Booking.js`)
- **How Code0 helped:** Analyzed the booking status rules and caught a real edge case — `PUT /api/bookings/:id/status` checked whether the *new* status was allowed, but did not validate the *current* status. Via direct API calls, a provider could jump straight from `Pending` to `Completed` or update a `Cancelled` booking.
- **What I independently verified:** Confirmed line-by-line that `DELETE /api/bookings/:id` properly blocks customer cancellation after `Pending`, and confirmed `PUT /api/bookings/:id/status` lacked transition validation.
- **Final outcome:** Added an `allowedTransitions` map in `server/routes/bookingRoutes.js` so invalid jumps and edits to `Completed`/`Rejected`/`Cancelled` bookings are rejected with `400`.

### 2. Authentication & Role-Based Security Audit (`server/middleware/authMiddleware.js`, `server/routes/authRoutes.js`)
- **How Code0 helped:** Walked through JWT verification (`protect`), role checks (`authorizeRoles`), bcrypt password hashing, and registration role restrictions to confirm no customer could register as an `admin`.
- **What I independently verified:** Tested `https://fixmate-16k4.onrender.com/api/auth/me`, `/api/admin/overview`, and `POST /api/reviews` without a token — all returned `401`. Also verified `formatUser()` never returns `password`.
- **Final outcome:** Confirmed authentication and RBAC logic had no privilege-escalation gaps.

### 3. Production CORS Restriction (`server/server.js`)
- **How Code0 helped:** Replaced open `app.use(cors())` with an explicit origin allowlist (`process.env.CLIENT_URL` + `http://localhost:5173`) while safely permitting requests without an `Origin` header (commit `1cd1fa4`).
- **What I independently verified:** Tested live requests with `curl` after Render redeployed and **caught a real production bug** — `Origin: https://fixmate-liard.vercel.app` returned `500 Internal Server Error` because `CLIENT_URL` trailing-slash/protocol mismatch caused exact string matching to fail and throw an unhandled error.
- **Final outcome:** Fixed `server/server.js` to normalize origins (trim + strip trailing slashes), include `https://fixmate-liard.vercel.app` cleanly, and return `callback(null, false)` instead of throwing a `500` error.

### 4. Review Integrity & Provider Rating Calculation (`server/models/Review.js`, `server/routes/reviewRoutes.js`, `server/routes/providerRoutes.js`)
- **How Code0 helped:** Documented the 5 defense layers preventing fake or duplicate reviews (frontend gating, `Completed` status check, ownership check, API duplicate check, MongoDB `unique: true` constraint) and designed 4 valid/invalid test cases.
- **What I independently verified:** Checked live `/api/providers` and `/api/reviews` endpoints, verified unauthenticated `POST /api/reviews` returns `401`, and verified `CustomerDashboard.jsx` only renders **Leave a Review** when `booking.status === "Completed" && !existingReview`.
- **Final outcome:** Confirmed rating aggregation (`averageRating` rounded to 1 decimal, `reviewCount`) and duplicate protection work correctly.

### 5. Frontend Auth Persistence & Booking UX (`client/src/context/AuthContext.jsx`, `client/src/pages/BookService.jsx`)
- **How Code0 helped:** Explained how `localStorage` (`fixmate_token` and `fixmate_user`) keeps users logged in across page refreshes, and spotted that `User.isAvailable` was returned by the API but never displayed in the booking form.
- **What I independently verified:** Confirmed `isAvailable` exists on `User.js`, reviewed the change in `BookService.jsx`, and verified `npm run build` passed with zero errors.
- **Final outcome:** Added a live availability indicator (`🟢` / `🔴`) next to each provider's name in `BookService.jsx` (commit `5c5ac86`).

## Screenshots / Demonstration
You can explore the live application directly at **https://fixmate-liard.vercel.app/** using the Demo Login Accounts above. *(Add screenshots of Home, Book Service, Customer Dashboard, Provider Dashboard, and Admin Dashboard in a `screenshots/` folder if desired.)*

## Future Enhancements
- Online payment gateway integration
- Real-time chat between customer and provider
- Live GPS technician tracking
- Email/SMS booking notifications and forgot-password flow
