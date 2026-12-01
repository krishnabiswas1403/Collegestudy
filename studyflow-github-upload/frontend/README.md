# StudyFlow – Student Task Manager (React Frontend)

StudyFlow is a modern, serene academic workspace built with **React.js**, **Vite**, **Tailwind CSS**, and **React Router**. It faithfully converts the original Google Stitch design, color palette, typography (Plus Jakarta Sans & Inter), and components into an interactive, reusable Single Page Application (SPA).

---

## 🚀 Quick Start Guide

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

### 2. Running the Application
Open your terminal inside the `frontend` folder and run:

```bash
# Navigate to the frontend directory (if not already there)
cd frontend

# Install dependencies (only needed the first time)
npm install

# Start the local development server
npm run dev
```

### 3. Open in Browser
Visit:
```
http://localhost:5173/
```

---

## 📂 Project Structure

```
frontend/
├── index.html                 # HTML shell with Google Fonts & Material Symbols
├── package.json               # Dependencies and scripts (React, Vite, React Router, Tailwind)
├── tailwind.config.js         # Exact Google Stitch color tokens and typography scale
├── postcss.config.js          # Tailwind CSS PostCSS plugin configuration
├── vite.config.js             # Vite development configuration
├── src/
│   ├── main.jsx               # React entry point
│   ├── App.jsx                # React Router configuration & Provider wrappers
│   ├── index.css              # Tailwind base, components, and scrollbar styles
│   ├── context/
│   │   ├── TaskContext.jsx    # Central state for tasks, statistics, filtering & modal
│   │   └── AuthContext.jsx    # Student profile state, mock authentication & courses
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx  # Responsive frame (Sidebar + Header + Content)
│   │   │   ├── Sidebar.jsx    # Nav rail with routes, weekly quota card & profile widget
│   │   │   └── Header.jsx     # Search bar, semester badge, "+ Add Task" button, avatar
│   │   └── tasks/
│   │       └── TaskModal.jsx  # Reusable modal for creating and editing assignments
│   └── pages/
│       ├── Dashboard.jsx      # Overview hero, 4 KPI cards, weekly SVG chart, focus timeline
│       ├── TaskManagement.jsx # List & Kanban views, search, priority & subject filters, quick entry
│       ├── StudentProfile.jsx # Profile details, GPA/milestones stats, editable form, notifications
│       ├── Login.jsx          # Ambient glow portal, campus SSO, email authentication
│       ├── Registration.jsx   # 2-column bento, 4-bar password strength meter, university signup
│       ├── CalendarView.jsx   # Weekly schedule & deadline calendar
│       └── AnalyticsView.jsx  # Academic velocity, study hours & streak metrics
```

---

## ✨ Key Features & State Management

1. **Task Management (CRUD & State)**:
   - **Add Task**: Via header "+ Add Task", dashboard "Quick Task", task manager "+ Add New Task", or right-side Quick Entry editor.
   - **Edit Task**: Pre-fills deliverable details and allows updating title, course, deadline, priority, status, and progress.
   - **Delete Task**: Removes task and automatically recalculates stats in real time.
   - **Status Updates**: Interactive checkboxes mark tasks as completed (100% progress) or return them to active state.
   - **Dual Views**: Seamless toggle between **List View** and **Kanban Board** (Pending, In Progress, Completed).

2. **Dynamic Live Statistics**:
   - Total Tasks, In Progress, Completed, Study Streak, and Term Velocity automatically react to changes in tasks.

3. **Student Profile**:
   - Editable student information with live toast notification on save.
   - Interactive notification switches (Email reminders, Mobile push, Weekly digest).
   - Export study data to JSON.

4. **Authentication Flows**:
   - Login page with demo one-click access and password visibility toggles.
   - Registration page with live 4-bar password strength indicator and .edu domain validation.

5. **Responsive Design**:
   - Full desktop navigation rail (260px) + mobile hamburger drawer for tablets and smartphones.
