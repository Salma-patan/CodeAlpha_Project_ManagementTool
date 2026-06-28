# ⚡ ProjectFlow - Collaborative Project Management Tool

A full-stack project management tool similar to Trello/Asana with **role-based access control**.

---

## 👥 Roles

| Role | Icon | Permissions |
|------|------|-------------|
| **Admin** | 👑 | Full access: manage all projects, users, tasks |
| **Team Leader** | 🎯 | Create projects, assign tasks to members |
| **Member** | 💻 | View & update own tasks, add comments |
| **Client** | 👁️ | View project progress, code, design, testing |

---

## 🔐 Demo Accounts (Pre-loaded)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@projectflow.com | admin123 |
| Team Leader | lead@projectflow.com | lead123 |
| Member | dev@projectflow.com | dev123 |
| Client | client@projectflow.com | client123 |

---

## 📋 Prerequisites

Make sure you have installed:
- **Node.js** v18 or above → https://nodejs.org
- **npm** (comes with Node.js)

Check versions:
```
node --version
npm --version
```

---

## 🚀 HOW TO RUN (Step by Step)

### Step 1 — Extract the ZIP
Extract `projectflow.zip` to a folder, e.g. `C:\Projects\projectflow` or `~/projectflow`

---

### Step 2 — Run the Backend

Open a **Terminal / Command Prompt**:

```bash
# Go to backend folder
cd projectflow/backend

# Install dependencies
npm install

# Start the backend server
npm start
```

You should see:
```
🚀 ProjectFlow Backend running on http://localhost:5000
📋 Demo Accounts:
   Admin:       admin@projectflow.com / admin123
   Team Leader: lead@projectflow.com  / lead123
   Member:      dev@projectflow.com   / dev123
   Client:      client@projectflow.com / client123
```

**Keep this terminal open!**

---

### Step 3 — Run the Frontend

Open a **second Terminal / Command Prompt**:

```bash
# Go to frontend folder
cd projectflow/frontend

# Install dependencies
npm install

# Start the frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:3000/
```

---

### Step 4 — Open the App

Open your browser and go to:
```
http://localhost:3000
```

---

## 🗂️ Project Structure

```
projectflow/
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── store.js          # In-memory database with demo data
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT authentication middleware
│   │   ├── routes/
│   │   │   ├── auth.js           # Login, Register, Users API
│   │   │   ├── projects.js       # Projects CRUD API
│   │   │   ├── tasks.js          # Tasks CRUD + Comments API
│   │   │   └── notifications.js  # Notifications API
│   │   └── server.js             # Express server + WebSocket
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   ├── AuthContext.jsx    # Auth state & role permissions
    │   │   └── ToastContext.jsx   # Toast notifications
    │   ├── components/
    │   │   └── Layout.jsx         # Sidebar + Topbar layout
    │   ├── pages/
    │   │   ├── Auth.jsx           # Login & Register page
    │   │   ├── Dashboard.jsx      # Role-based dashboard
    │   │   ├── Projects.jsx       # Projects list
    │   │   ├── ProjectDetail.jsx  # Kanban board + task management
    │   │   ├── MyTasks.jsx        # Personal task list
    │   │   └── Users.jsx          # User management (admin only)
    │   ├── App.jsx                # Routes & role-based navigation
    │   ├── main.jsx               # React entry point
    │   └── index.css              # Global dark theme styles
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ✨ Features

- ✅ Role-based login & registration
- ✅ Role-specific dashboards (each role sees different pages)
- ✅ Project creation with team members & clients
- ✅ Kanban board (To Do / In Progress / Done)
- ✅ Task assignment (only Team Leader & Admin)
- ✅ Task types: Design, Development, Testing, Review
- ✅ Priority levels: High, Medium, Low
- ✅ Comments on tasks (all roles)
- ✅ Client overview panel (Design / Dev / Testing progress)
- ✅ Real-time notifications via WebSocket
- ✅ Overdue task detection & alerts
- ✅ Progress tracking per project
- ✅ Dark theme UI

---

## ⚠️ Important Notes

- **Data resets** when you restart the backend (it uses in-memory storage, not a real database)
- Both terminals (backend + frontend) must stay open while using the app
- Backend runs on port **5000**, Frontend on port **3000**

---

## 🛠️ Troubleshooting

**"npm not found"** → Install Node.js from https://nodejs.org

**Port already in use** → Change PORT in backend: `PORT=5001 npm start`

**CORS error** → Make sure backend is running on port 5000 before opening frontend

**npm install fails** → Delete `node_modules` folder and run `npm install` again
