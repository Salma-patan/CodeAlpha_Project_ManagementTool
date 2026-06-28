# 🗂️ Clarity PM — Full-Stack Project Management Tool

A collaborative Trello/Asana-style app with:
- Kanban boards, task cards, comments
- JWT authentication (login / register)
- Real-time updates via **Socket.IO**
- REST API backend (Node.js + Express)
- React frontend with CSS Modules

---

## 📁 Project Structure

```
clarity-pm/
├── backend/          ← Node.js + Express API
│   └── src/
│       ├── index.js          (entry point + Socket.IO)
│       ├── middleware/auth.js (JWT middleware)
│       ├── models/store.js   (in-memory DB with seed data)
│       └── routes/           (auth, projects, tasks, comments)
└── frontend/         ← React app
    └── src/
        ├── App.js
        ├── context/AuthContext.js
        ├── pages/  (AuthPage, Dashboard)
        └── components/ (Board, TaskModal, Sidebar, Topbar…)
```

---

## ✅ Prerequisites

Install these before starting:

- **Node.js** v18+ → https://nodejs.org
- **npm** v9+ (comes with Node)

Check versions:
```bash
node -v
npm -v
```

---

## 🚀 How to Run

### Step 1 — Start the Backend

```bash
cd clarity-pm/backend
npm install
npm start
```

You should see:
```
Server running on http://localhost:5000
```

---

### Step 2 — Start the Frontend (new terminal)

```bash
cd clarity-pm/frontend
npm install
npm start
```

Your browser opens automatically at **http://localhost:3000**

---

## 🔑 Demo Login Credentials

| Email            | Password      |
|------------------|---------------|
| alex@demo.com    | password123   |
| priya@demo.com   | password123   |
| omar@demo.com    | password123   |
| sara@demo.com    | password123   |

Or click **Register** to create a new account.

---

## 🌟 Features

| Feature | Description |
|---|---|
| Auth | Register / Login with JWT tokens |
| Projects | Create group projects with colors & emoji |
| Board | Kanban columns: To do → In progress → Review → Done |
| Tasks | Create, update status, set priority & assignees |
| Comments | Post comments in real time inside task modal |
| My Tasks | View all tasks assigned to you |
| Real-time | Socket.IO broadcasts task & comment changes live |
| Search | Filter tasks by title across all columns |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, CSS Modules |
| Backend | Node.js, Express |
| Real-time | Socket.IO |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Data | In-memory store (seed data included) |

> 💡 **Production upgrade:** Replace `src/models/store.js` with PostgreSQL + Prisma for persistent storage.

---

## 📡 API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
DELETE /api/projects/:id

GET    /api/tasks?projectId=xxx
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/comments?taskId=xxx
POST   /api/comments
DELETE /api/comments/:id
```
