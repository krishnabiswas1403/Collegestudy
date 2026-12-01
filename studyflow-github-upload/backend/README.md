# StudyFlow Backend API (Node.js + Express + MongoDB)

REST API for the StudyFlow Student Task Manager, featuring JWT authentication, bcrypt password hashing, Mongoose data modeling, input validation, CORS support, and strict per-student task isolation.

## Folder Structure

```
backend/
├── .env.example
├── .gitignore
├── package.json
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── models/
│   │   ├── Student.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── seed/
│   │   └── seedDemo.js
│   └── utils/
│       ├── AppError.js
│       └── jwt.js
└── tests/
    └── api.test.js
```

## Setup & MongoDB Configuration

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Set a strong `JWT_SECRET` and configure `MONGODB_URI`:
   - **Local MongoDB**: `mongodb://127.0.0.1:27017/studyflow`
   - **MongoDB Atlas**: `mongodb+srv://<db_username>:<db_password>@<cluster-url>/studyflow?retryWrites=true&w=majority`

3. (Optional) Seed the demo student (`alex.morgan@stanford.edu`) and sample tasks:
   ```bash
   npm run seed
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /api/health` — Server and database health check
- `POST /api/auth/register` — Register a new student
- `POST /api/auth/login` — Sign in and receive a JWT
- `GET /api/auth/me` — Get current student profile (Protected)
- `PUT /api/auth/profile` — Update current student profile & notifications (Protected)
- `GET /api/tasks` — List tasks belonging to the signed-in student (Protected)
- `GET /api/tasks/:id` — Get a single task owned by the signed-in student (Protected)
- `POST /api/tasks` — Create a new task (Protected)
- `PUT /api/tasks/:id` — Edit a task (Protected)
- `PATCH /api/tasks/:id/status` — Update task status & progress (Protected)
- `DELETE /api/tasks/:id` — Delete a task (Protected)
