# StudyFlow – Student & Teacher Task Manager

A full-stack academic task management application built with **React + Vite + Tailwind CSS** (`frontend/`) and **Node.js + Express + MongoDB + Mongoose** (`backend/`) featuring JWT authentication, bcrypt password hashing, and role-based access control (`STUDENT` and `TEACHER`).

---

## Project Structure

```text
├── frontend/                 # React + Vite + Tailwind CSS client
│   ├── public/               # Static logo & avatar assets
│   ├── src/
│   │   ├── components/       # Layout (Header, Sidebar) & TaskModal
│   │   ├── context/          # AuthContext & TaskContext
│   │   ├── pages/            # Login, Registration, Dashboard, TeacherDashboard, Tasks, Profile
│   │   └── services/         # API client (fetch + JWT)
│   ├── .env.example
│   ├── vercel.json           # Vercel SPA routing config
│   └── vite.config.js
└── backend/                  # Express + Mongoose REST API
    ├── src/
    │   ├── config/           # MongoDB connection
    │   ├── controllers/      # Auth, Task, and Teacher controllers
    │   ├── middleware/       # JWT auth, role checks, validation, error handler
    │   ├── models/           # Student/User & Task schemas
    │   ├── routes/           # /api/auth, /api/tasks, /api/teacher
    │   └── seed/             # Seed script for initial accounts
    ├── tests/                # API integration tests
    └── .env.example
```

---

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Update MONGODB_URI, JWT_SECRET, SEED_STUDENT_PASSWORD, and SEED_TEACHER_PASSWORD in backend/.env
npm run seed
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## Vercel Deployment (Frontend)
1. Set **Root Directory** to `frontend`.
2. Set **Framework Preset** to `Vite`, **Build Command** to `npm run build`, and **Output Directory** to `dist`.
3. Add environment variable `VITE_API_URL` pointing to your deployed backend API URL (e.g. `https://your-backend.onrender.com/api`).
