# TaskFlow – Task Management Application

A small full-stack academic project: register, log in, and manage your own tasks.

**Stack:** React + Vite · Express · SQLite (Node's built-in `node:sqlite`, a local file, **no external database**) · JWT · bcryptjs · Axios · React Router · Lucide icons

## Features
- Register / log in / log out with JWT authentication (passwords hashed with bcrypt)
- Five pages: Login, Register, Dashboard, My Tasks, Profile
- Create, view, edit, delete tasks; mark complete / back to pending
- Search by title, filter by status (Pending / Completed / Overdue) and priority, sort by due date
- Dashboard statistics calculated live from the database (overdue = pending + due date before today)
- Every task query is scoped to the logged-in user, so users cannot see or change each other's tasks
- Responsive layout with a collapsible sidebar on mobile

## Database
The backend stores everything in one SQLite file (`backend/data/taskflow.db` by default).
The file and the two tables (`users`, `tasks`) are **created automatically** the first time the server starts.
There is nothing to install, import or configure. To start fresh, stop the server and delete the `backend/data` folder.

## Folder structure
```
taskflow/
  frontend/   React app (Vite)
  backend/    Express REST API + SQLite (config/db.js creates the tables)
```

## Run locally (Windows, Mac or Linux)

**Prerequisite:** [Node.js](https://nodejs.org) **22.13 or newer** (LTS 22 or 24, or the current release). Nothing needs to be compiled, so no Visual Studio or Python is required.
Node prints a one-line "SQLite is an experimental feature" warning on start. That is normal and harmless.

1. **Backend**
   ```
   cd backend
   copy .env.example .env        (Mac/Linux: cp .env.example .env)
   ```
   Open `.env` and set `JWT_SECRET` to a long random string. Then:
   ```
   npm install
   npm start
   ```
   You should see `TaskFlow API running on port 5000`. Check http://localhost:5000/api/health.
2. **Frontend** (new terminal)
   ```
   cd frontend
   copy .env.example .env        (Mac/Linux: cp .env.example .env)
   npm install
   npm run dev
   ```
3. **Open** http://localhost:5173 (use `localhost`, not `127.0.0.1`, because CORS only allows the origin in `CLIENT_URL`).

XAMPP, Apache, MySQL and phpMyAdmin are **not needed** any more.

### Quick test checklist
1. Register an account → you land on Login → log in.
2. Add tasks (one with a past due date) → the Dashboard counts and Overdue number update.
3. On My Tasks: search, filter, sort, edit, complete, delete (with confirmation).
4. Refresh the page → you stay logged in. Log out → protected pages redirect to Login.
5. Register a second account → it shows none of the first account's tasks.

## API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List own tasks. Query: `search`, `status` (Pending/Completed/Overdue), `priority`, `sort` (due_asc/due_desc), `limit` |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update task (any of title, description, priority, dueDate, status) |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/dashboard/stats` | `{ total, pending, completed, overdue }` |

All `/api/tasks` and `/api/dashboard` routes need `Authorization: Bearer <token>`.

## Security notes
- Passwords are hashed with bcrypt (via `bcryptjs`); plain-text passwords are never stored.
- All SQL uses parameterized queries; inputs are validated on the server.
- Task queries always include `user_id` from the verified token. Requests for another user's task return 404.
- Secrets live in `.env` files, which are git-ignored. Only `.env.example` is committed.
- CORS only allows the origins listed in `CLIENT_URL`.
- The JWT is kept in `localStorage`. That is simple and fine for a student project, but it is readable by any script on the page, so a production app would use an httpOnly cookie instead.

## Putting it online

Because the database is a file on the backend's disk, the backend must run on a host whose disk is kept between restarts.

> **Important:** Render's free web services have an *ephemeral* filesystem, so the SQLite file is wiped on every redeploy or restart, and users/tasks are lost. Render's docs say a persistent disk is available on paid services only. This is fine for a demo, but not for data you want to keep.

### Option A – Render (Node web service)
- New → **Web Service** → connect your GitHub repo → **Root Directory:** `backend`
- Build command: `npm install`  ·  Start command: `npm start`
- Environment variables: `NODE_VERSION=22` (or newer), `JWT_SECRET`, and `CLIENT_URL` = your Vercel URL (no trailing slash).
- **To keep data (paid):** add a persistent Disk (Advanced → Add Disk), e.g. mount path `/var/data`, and set `DB_PATH=/var/data/taskflow.db`.
- **Free tier:** leave `DB_PATH` unset. Data resets on redeploy/restart, and the service also sleeps when idle (first request can take about 30–60 seconds).

### Option B – any host that gives you a persistent disk or volume
Fly.io, Railway, a VPS, etc. all work the same way: run `npm start` in `backend`, set `JWT_SECRET` and `CLIENT_URL`, and point `DB_PATH` at the mounted volume. Check each provider's current pricing and volume rules.

### Frontend on Vercel
- New Project → import the repo → **Root Directory:** `frontend` (framework: Vite)
- Environment variable: `VITE_API_URL` = `https://<your-backend-url>/api`
- Deploy. `vercel.json` already rewrites all routes to `index.html` so page refreshes work.
- Then set `CLIENT_URL` on the backend to the Vercel URL and redeploy the backend.

### GitHub
```
git init
git add .
git commit -m "TaskFlow"
```
Check that no `.env` or `.db` file appears in `git status` before committing.

## Troubleshooting
- **"Cannot reach the server"** – the backend isn't running, `VITE_API_URL` is wrong, or you opened the site from an origin not listed in `CLIENT_URL`.
- **`npm install` fails or `Cannot find module` errors** – delete the `node_modules` folder (and `package-lock.json` if it exists) in that folder and run `npm install` again. Make sure `node -v` shows 22.13 or newer.
- **`No such built-in module: node:sqlite`** – your Node.js is too old. Install the current LTS from nodejs.org.
- **Users or tasks disappeared after a deploy** – your host has an ephemeral disk. Use a persistent disk and `DB_PATH` (see above).
