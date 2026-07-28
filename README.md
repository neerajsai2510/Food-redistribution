# FoodBridge — Smart Food Redistribution App

A full-stack MERN application connecting food donors (hotels, restaurants, events) with NGOs and volunteers to redistribute surplus food.

---

## Project Structure

```
food-redistribution/
├── backend/               # Node.js + Express API
│   ├── config/db.js       # MongoDB connection
│   ├── middleware/auth.js  # JWT protect + role middleware
│   ├── models/
│   │   ├── User.js        # User schema (donor/ngo/volunteer)
│   │   └── Food.js        # Food listing schema
│   ├── routes/
│   │   ├── auth.js        # POST /register, POST /login, GET /me
│   │   ├── food.js        # CRUD + accept/complete routes
│   │   └── user.js        # Profile + stats routes
│   ├── server.js          # Express entry point
│   └── .env.example       # Environment variable template
│
└── frontend/              # React + Vite + Tailwind CSS
    └── src/
        ├── components/
        │   ├── Navbar.jsx
        │   └── FoodCard.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── FoodListings.jsx
        │   ├── AddFood.jsx
        │   └── Profile.jsx
        └── utils/
            └── api.js
```

---

## Setup Instructions

### 1. Backend

```bash
cd backend
npm install

# Copy env file and fill in values
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT secret

npm run dev
# API runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

The frontend proxies `/api` requests to `localhost:5000` via `vite.config.js`.

---

## API Routes

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login, get JWT |
| GET | /api/auth/me | Auth | Get own user |
| POST | /api/food | Donor | Create food listing |
| GET | /api/food | Auth | List food (role-filtered) |
| GET | /api/food/:id | Auth | Get single listing |
| PATCH | /api/food/:id/accept | NGO/Volunteer | Accept listing |
| PATCH | /api/food/:id/complete | Auth | Mark completed |
| DELETE | /api/food/:id | Donor | Delete own listing |
| GET | /api/user/me | Auth | Get own profile |
| PATCH | /api/user/me | Auth | Update profile |
| GET | /api/user/stats | Auth | Activity stats |

---

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/food-redistribution
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

---

## Deployment

| Layer | Service | Notes |
|-------|---------|-------|
| Frontend | Vercel / Netlify | Connect GitHub, auto-deploy |
| Backend | Render / Railway | Set env vars in dashboard |
| Database | MongoDB Atlas | Free 512MB tier |

For production, update the frontend `api.js` baseURL from `/api` to your deployed backend URL.

---

## Phase 2 / 3 Extensions

- **Google Maps API** — show food pins on a map, distance-based filtering
- **Socket.io** — real-time notifications when NGO accepts
- **Cloudinary** — image upload for food listings
- **Ratings system** — donors and NGOs rate each other after completion
- **Admin dashboard** — verify NGOs, view analytics, flag bad actors
