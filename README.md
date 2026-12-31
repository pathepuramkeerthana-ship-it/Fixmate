# FixMate – Home Service Booking & Management System (MERN Stack)

FixMate is a full-stack home-service booking web application built with **MongoDB, Express.js, React.js (Vite), and Node.js**. It connects customers with local service professionals (plumbers, electricians, AC technicians, cleaners, appliance repairers, and carpenters) through one simple platform.

## Features by Role

### Customer
- Register and log in securely (JWT + bcrypt password hashing)
- Browse and search live home services loaded from MongoDB
- View available providers with their skills and average star ratings
- Book a service with problem details, address, preferred date, and time
- Track booking status (`Pending` → `Accepted` → `In Progress` → `Completed`)
- Filter bookings by status and cancel `Pending` bookings
- Submit a 1–5 star rating and review after a booking is `Completed`

### Service Provider
- Register as a provider with skills
- View incoming customer booking requests assigned to them
- Accept or Reject `Pending` bookings
- Move accepted jobs to `In Progress` and then `Completed`

### Admin
- Dedicated Admin Dashboard with live summary counts
- Add, edit, and delete home services
- View all customers and providers and toggle provider availability
- Monitor and update all platform bookings
- View and delete customer reviews

## Tech Stack
- **Frontend:** React.js, Vite, React Router DOM, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication & Security:** JWT (`jsonwebtoken`), password hashing (`bcryptjs`), role-based access middleware

## Project Structure

```text
Internship_task/
├── client/                  # React + Vite frontend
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

## How to Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/) running locally (or a MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file inside `server/` (you can copy `.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fixmate
JWT_SECRET=your_long_random_secret_here
```

Seed the 6 starter services, 3 demo providers, and 1 demo admin account:
```bash
node seed.js
```

Start the backend server:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend Setup
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## Demo Login Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@fixmate.demo` | `admin123` |
| Provider (Plumbing) | `ravi@fixmate.demo` | `provider123` |
| Provider (Electrical) | `anita@fixmate.demo` | `provider123` |
| Provider (AC/Appliance) | `vikram@fixmate.demo` | `provider123` |
| Customer | Register a new account on `/register` | Your chosen password |

## Main API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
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
| `PUT` | `/api/bookings/:id/status` | Provider / Admin | Update booking status |
| `DELETE` | `/api/bookings/:id` | Customer / Admin | Cancel a `Pending` booking |
| `GET` | `/api/reviews` | Public | List all reviews |
| `GET` | `/api/reviews/my` | Protected | List logged-in customer's reviews |
| `POST` | `/api/reviews` | Customer | Submit a review for a `Completed` booking |
| `DELETE` | `/api/reviews/:id` | Admin | Delete a review |
| `GET` | `/api/admin/overview` | Admin | Fetch counts, users, services, and bookings |
| `PUT` | `/api/admin/providers/:id/availability` | Admin | Toggle provider availability |

## Future Enhancements
- Online payment gateway integration
- Real-time chat between customer and provider
- Live GPS technician tracking
- Email/SMS booking notifications
