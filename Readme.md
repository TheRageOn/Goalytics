# ⚽ Goalytics — FIFA World Cup 2026 Prediction Platform

A full-stack football prediction platform where users predict match scores, earn points, and compete on a global leaderboard. Built for FIFA World Cup 2026 (USA · Canada · Mexico).

---

## 🚀 Features

### 👤 User
- Register / login with JWT authentication
- Browse all 104 WC 2026 fixtures by stage or group
- Submit score predictions before kick-off (up to 3 attempts per match)
- View personal prediction history and points earned
- Compete on the global leaderboard
- Withdraw earned points via Esewa

### 🛠️ Admin
- Create, edit, and delete matches
- Update live scores and match status
- Points auto-evaluated when a match is set to **Finished**
- Manage users and process withdrawal requests

---

## 🎯 Scoring System

| Prediction | Points |
|---|---|
| Correct outcome (win/draw/loss) | **+2** |
| Exact scoreline | **+10** |

Each user gets **3 attempts per match** to update their prediction before kick-off.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Payments | Esewa (manual processing) |

---

## 📂 Project Structure

```
goalytics/
├── backend/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth & admin guards
│   ├── model/           # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── services/        # Business logic
│   ├── utils/           # JWT helper
│   ├── .env.example     # Required environment variables
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── app/             # Next.js App Router pages
    │   ├── admin/       # Admin dashboard & management
    │   ├── user/        # User dashboard, matches, predictions
    │   ├── login/
    │   └── signup/
    ├── components/      # Shared NavBar components
    ├── lib/api.js       # Centralised API client
    ├── .env.example     # Required environment variables
    └── package.json
```

---

## ⚙️ Local Setup

### 1. Clone the repo

```bash
git clone <repository-url>
cd goalytics
```

### 2. Backend

```bash
cd backend
npm install

# Copy the example env and fill in your values
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CLIENT_URL

npm run dev        # development (nodemon)
npm start          # production (node)
```

### 3. Frontend

```bash
cd frontend
npm install

# Copy the example env and fill in your values
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL

npm run dev        # development
npm run build      # production build
npm start          # production server
```

---

## 🔐 Environment Variables

### Backend — `backend/.env`

| Variable | Description |
|---|---|
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Strong random secret — run `openssl rand -hex 64` |
| `ADMIN_EMAIL` | Email used to log in as admin |
| `ADMIN_PASSWORD` | Admin password (strong, unique) |
| `CLIENT_URL` | Frontend URL for CORS (e.g. `https://yourapp.vercel.app`) |

### Frontend — `frontend/.env.local`

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `https://yourapi.onrender.com/api`) |

> ⚠️ Never commit `.env` or `.env.local`. Both are in `.gitignore`.  
> Use the provided `.env.example` files as templates.

---

## 🚢 Deployment

### Backend (e.g. Render / Railway)
1. Connect your GitHub repo
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Add all environment variables from `backend/.env.example`

### Frontend (e.g. Vercel)
1. Connect your GitHub repo, select the `frontend/` directory as root
2. Framework: **Next.js** (auto-detected)
3. Add `NEXT_PUBLIC_API_URL` pointing to your deployed backend

### Admin account
The admin account is **auto-created** on the first login attempt using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your backend env. No seed script needed.

---

## � API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/change-password` | User | Change password |
| GET | `/api/matches` | — | All matches |
| GET | `/api/matches/upcoming` | — | Upcoming matches |
| GET | `/api/matches/groups` | — | Groups & teams |
| POST | `/api/matches` | Admin | Create match |
| PUT | `/api/matches/:id` | Admin | Update match |
| DELETE | `/api/matches/:id` | Admin | Delete match |
| POST | `/api/predictions` | User | Create prediction |
| PUT | `/api/predictions/:id` | User | Update prediction |
| GET | `/api/predictions/user/me` | User | My predictions |
| GET | `/api/users/leaderboard` | — | Leaderboard |
| GET | `/api/stats/user/dashboard` | User | User dashboard stats |
| GET | `/api/stats/admin/dashboard` | Admin | Admin dashboard stats |
| POST | `/api/withdrawals` | User | Request withdrawal |
| GET | `/api/withdrawals/options` | User | Withdrawal options |
| GET | `/api/withdrawals/admin/pending` | Admin | Pending withdrawals |
| PUT | `/api/withdrawals/admin/:id/status` | Admin | Complete withdrawal |

---

## 👨‍💻 Author

Goalytics — FIFA World Cup 2026 Prediction Platform
