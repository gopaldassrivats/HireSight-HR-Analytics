# HireSight — Login & Notifications Setup

This update adds recruiter login, protected API routes, a profile/sign-out menu, and a working notification center. Existing Candidates, Job_Openings and Applications tables are preserved.

## 1. Configure the backend

1. Open `backend` in VS Code.
2. Copy `.env.example` to a new file named `.env`.
3. Enter your existing MySQL credentials and database name. Do not upload or share `.env`.
4. Replace `JWT_SECRET` with a long random secret. Example generation command (run in a terminal): `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
5. Set `RECRUITER_NAME`, `RECRUITER_EMAIL` and `RECRUITER_PASSWORD` to the login account you want to create.

## 2. Add the two new database tables

Open MySQL Workbench, select the existing `hr_analytics` database, open `backend/database/auth_notifications.sql`, and execute it. It only creates `Recruiters` and `Notifications` if they do not already exist. It does not drop or modify your existing tables or records.

## 3. Install backend packages and create the login

In VS Code terminal:

```bash
cd backend
npm install
npm run create-recruiter
```

The setup script stores a bcrypt password hash, not the plain password. After it succeeds, remove the `RECRUITER_PASSWORD` line from `backend/.env` (keep the other settings). You can also remove `RECRUITER_NAME` and `RECRUITER_EMAIL` after setup.

## 4. Start the backend

```bash
cd backend
npm run dev
```

Expected message: `HireSight API running on port 5000`.

## 5. Start the frontend

Open a second VS Code terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Sign in using the email and password configured in step 1.

## 6. Test it

- Sign in and confirm the existing dashboard, candidates, jobs and applications still load.
- Open the bell icon. The notification panel displays unread/read items.
- Add an application. A “New application received” notification should appear.
- Change an application's status. An “Application status updated” notification should appear.
- Mark one notification read or choose “Mark all read”.
- Open the recruiter avatar and sign out. Protected workspace APIs should require login again.

## Troubleshooting

- **Invalid email or password:** rerun `npm run create-recruiter` after checking the three recruiter variables in `.env`.
- **JWT_SECRET missing:** add it to `backend/.env` and restart the backend.
- **Table doesn't exist:** execute `backend/database/auth_notifications.sql` against `hr_analytics`.
- **MySQL connection failed:** check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD and DB_NAME in `backend/.env`.
- **Port 5000 is busy:** change PORT in `.env` and set the frontend API URL in `frontend/.env` to `http://localhost:YOUR_PORT/api`.

For a real production deployment, use HTTPS, secure HttpOnly cookies, rate limiting and stronger operational secret management. This local project uses a bearer token in browser localStorage for a straightforward demonstration.
