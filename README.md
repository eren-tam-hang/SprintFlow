# SprintFlow

**Real-time collaborative project management platform** — think Linear/Jira-style boards with live updates, workspaces, and team features. Built to demonstrate production-ready patterns: REST API, JWT auth, role-based workspaces, WebSockets, and a modern React frontend.

### Suggested GitHub repo name

**`sprintflow`** or **`sprintflow-app`** — short, memorable, and professional.

### What you built (summary)

- **Full-stack web app**: Auth (sign up / sign in), workspaces, projects, and Kanban boards.
- **Real-time**: When one user moves or edits a task, others see it instantly (Socket.io).
- **Multi-tenant**: Workspaces with members and roles; invite by email (API ready).
- **REST API**: JWT-protected endpoints for users, workspaces, projects, tasks; validation and error handling.
- **Modern UI**: Dark theme, drag-and-drop columns (Backlog → To Do → In Progress → In Review → Done), modals, loading states.

---

## Why this project stands out on a resume

- **Real-time collaboration**: Socket.io for live task updates across clients (no refresh).
- **Multi-tenant workspaces**: Workspaces with members and roles (owner/admin/member).
- **Structured API**: REST with validation, auth middleware, and clear resource hierarchy.
- **Modern frontend**: React 18, Vite, drag-and-drop Kanban (@dnd-kit), responsive UI.
- **Auth & security**: JWT, bcrypt, protected routes, and workspace-level access control.

**Tech stack:** Node.js, Express, MongoDB (Mongoose), Socket.io, React, Vite, React Router, @dnd-kit.

---

## Quick start

### Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET
npm install
npm run dev
```

Runs at **http://localhost:5000** (or set `PORT` in `.env` if the port is in use). Health: `GET http://localhost:5000/health`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs at **http://localhost:5173**. The Vite config proxies `/api` and `/socket.io` to the backend (default port 5000; update `vite.config.js` if you use a different `PORT`).

### 3. Use the app

1. Open http://localhost:5173 → **Sign up** (creates user + default workspace).
2. Create a **workspace** (or use the default), then **New project**.
3. Open the project → **Add task**, drag tasks between columns (Backlog → To Do → In Progress → In Review → Done).
4. Open the same board in another browser/incognito (different user) to see **real-time updates** when you move or edit tasks.

---

## Project structure

```
├── backend/
│   ├── src/
│   │   ├── config/       # DB connection
│   │   ├── controllers/  # Auth, Workspace, Project, Task
│   │   ├── middleware/   # JWT protect, workspace membership
│   │   ├── models/       # User, Workspace, Project, Task
│   │   ├── routes/       # REST routes + validation
│   │   ├── socket/       # Socket.io auth & event forwarding
│   │   └── index.js      # Express + HTTP server + Socket.io
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/          # API client (auth, workspaces, projects, tasks)
│   │   ├── components/   # KanbanColumn, TaskCard, TaskForm
│   │   ├── context/      # AuthContext
│   │   ├── hooks/        # useSocket
│   │   ├── pages/        # Login, Register, Dashboard, ProjectBoard
│   │   └── main.jsx, App.jsx
│   └── package.json
└── README.md
```

---

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/auth/register` | Register + default workspace |
| POST   | `/api/auth/login`    | Login, returns JWT |
| GET    | `/api/auth/me`       | Current user (Bearer token) |
| GET    | `/api/workspaces`    | List workspaces for user |
| POST   | `/api/workspaces`    | Create workspace |
| GET    | `/api/workspaces/:id`| Get workspace |
| POST   | `/api/workspaces/:id/invite` | Invite by email |
| GET    | `/api/workspaces/:id/projects` | List projects |
| POST   | `/api/workspaces/:id/projects` | Create project |
| GET/PATCH/DELETE | `/api/projects/:id` | Get/update/delete project |
| GET    | `/api/projects/:id/tasks` | List tasks |
| POST   | `/api/tasks`         | Create task |
| PATCH  | `/api/tasks/:id`     | Update task |
| PATCH  | `/api/tasks/:id/move`| Move (status/order) |
| DELETE | `/api/tasks/:id`     | Delete task |

**Real-time (Socket.io):** Connect with `auth: { token }`. Join room: `join:project` with `projectId`. Events: `task:created`, `task:updated`, `task:moved`, `task:deleted` (broadcast to room).

---

## Resume bullet ideas

- *Built a real-time collaborative project management platform (SprintFlow) with WebSocket sync, role-based workspaces, and drag-and-drop Kanban boards using MERN stack and Socket.io.*
- *Designed RESTful API with JWT authentication, workspace-level access control, and Socket.io for live task updates across multiple clients.*
- *Implemented multi-tenant workspaces with invite flow and RBAC; real-time UI with React and @dnd-kit for Kanban boards.*

---

## License

MIT.
