# ⚡ ProjectFlow - Project Management Tool

A full-stack collaborative project management tool similar to Trello/Asana with role-based access control.

## 👥 Roles

| Role | Permissions |
|------|------------|
| 👑 Admin | Full access - manage all projects, users, tasks |
| 🎯 Team Leader | Create projects, assign tasks to members |
| 💻 Member | View & update own tasks, add comments |
| 👁️ Client | View project progress, design, code, testing |

## 🔐 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@projectflow.com | admin123 |
| Team Leader | lead@projectflow.com | lead123 |
| Member | dev@projectflow.com | dev123 |
| Client | client@projectflow.com | client123 |

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite |
| Backend | Node.js + Express.js |
| Auth | JWT Tokens |
| Realtime | WebSockets |
| Styling | CSS (Dark Theme) |

## 🚀 How to Run

### Step 1 - Install Node.js
Download from https://nodejs.org

### Step 2 - Run Backend
```bash
cd backend
npm install
npm start
```

### Step 3 - Run Frontend
```bash
cd frontend
npm install
npm run dev
```

### Step 4 - Open Browser
http://localhost:3000

## ✨ Features

- ✅ Role-based login and registration
- ✅ Role-specific dashboards
- ✅ Project creation with team members and clients
- ✅ Kanban board (To Do / In Progress / Done)
- ✅ Task assignment (only Team Leader and Admin)
- ✅ Task types - Design, Development, Testing, Review
- ✅ Priority levels - High, Medium, Low
- ✅ Comments on tasks
- ✅ Client overview panel
- ✅ Real-time notifications
- ✅ Progress tracking per project
- ✅ Dark theme UI

## 📁 Project Structure
project-mgmt/

├── backend/

│   ├── src/

│   │   ├── routes/        # API routes

│   │   ├── middleware/    # Auth middleware

│   │   ├── data/          # In-memory database

│   │   └── server.js      # Main server

│   └── package.json

│

└── frontend/

├── src/

│   ├── pages/         # All pages

│   ├── components/    # Reusable components

│   ├── context/       # Auth & Toast context

│   └── App.jsx        # Main app with routing

└── package.json

## 👨‍💻 Developed By
Salma Patan

### GitHub Link
https://github.com/Salma-patan/CodeAlpha_Project_ManagementTool
