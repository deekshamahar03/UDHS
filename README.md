# Universal Digital Handover System (UDHS)

UDHS helps teams transfer responsibilities, work in progress, contacts, dependencies, and useful resources when a person changes roles. A completeness checker highlights information that may be missing before a handover is submitted.

## Features

- Role-aware accounts for administrators, managers, and members
- Dashboard with handover status, task deadlines, activity, and completeness warnings
- Seven-step handover wizard with successor selection, responsibilities, tasks, contacts, dependencies, notes, and resources
- Successor review and accept/reject flow
- Task assignment and status updates
- Knowledge base, authenticated document downloads, and in-app notifications
- Admin overview, user management, all handovers, and activity log

## Dashboard preview

![UDHS dashboard preview](./client/public/dashboard-preview.png)

## Technology

- Frontend: React 18, Vite, Tailwind CSS 3, React Router 7
- Backend: Node.js 20+, Express, Mongoose
- Database: MongoDB
- Authentication: JWT and bcryptjs
- File uploads: Multer, stored locally in `server/uploads`

## Run locally on Windows

Install Node.js 20+ and start MongoDB first. Open two VS Code terminals at the project root.

**Terminal 1 — backend**

```powershell
cd server
copy .env.example .env
npm install
npm run seed
npm run dev
```

**Terminal 2 — frontend**

```powershell
cd client
copy .env.example .env
npm install
npm run dev
```

If either `.env` file already exists, keep it and skip its `copy` command so you do not overwrite your settings. For a local MongoDB installation, the server example uses `mongodb://127.0.0.1:27017/udhs`. Set a private `JWT_SECRET` in `server/.env` before using the app beyond local development.

Open [http://localhost:5173](http://localhost:5173).

> `npm run seed` resets the demo database collections and restores the sample records. Do not run it against a database containing data you want to keep.

## Demo accounts

All seeded demo accounts use the password `Password@123`.

| Role | Email |
|---|---|
| Admin | `admin@udhs.com` |
| Manager | `manager@udhs.com` |
| Member | `rahul@udhs.com` |
| Member | `anita@udhs.com` |
| Member | `karthik@udhs.com` |
| Member | `meera@udhs.com` |
| Member | `sanjay@udhs.com` |

## Architecture

The React single-page app calls the Express REST API through shared Axios API modules. Express routes validate requests and apply authentication/role middleware before controllers use Mongoose models and shared services. MongoDB stores accounts, organizations, handovers, tasks, documents, notifications, and activity records. JWTs authenticate API requests; handover and task permissions are checked against the current user and record.

## Project report notes

- **Architecture:** A React/Vite client and a Node/Express REST API are separated into frontend API modules, backend routes/controllers, shared services, and Mongoose models.
- **Database schema:** Users belong to organizations. Handovers store transition details and embedded responsibilities, contacts, dependencies, and deadlines. Tasks, documents, notifications, and activities are separate records linked to their related users and handovers.
- **Security:** Passwords are hashed with bcryptjs; authenticated routes use JWTs; role and record-level access checks protect data; inputs are validated; password fields are excluded from API responses; uploads are limited by file type and size and downloads require authorization.
- **Limitations:** Uploaded files currently live on the server's local disk and can be lost when a hosting platform replaces its temporary filesystem. Email delivery and external cloud file storage are not included. Demo accounts and data are intended only for development.
- **Future scope:** Durable cloud file storage, email notifications, PDF export, follow-up reminders, Q&A threads, and expanded automated tests.

## Project documentation

See [SETUP_AND_DEPLOYMENT.md](./SETUP_AND_DEPLOYMENT.md) for setup details and the deployment checklist, [TESTING.md](./TESTING.md) for manual checks, and [PROGRESS_TRACKER.md](./PROGRESS_TRACKER.md) for project status.
