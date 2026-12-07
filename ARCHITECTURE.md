# ARCHITECTURE.md

## Style
Classic 3-tier MERN, REST API, stateless JWT auth.

```
 Browser (React SPA, Vite, Tailwind)
   │  axios + Bearer JWT
   ▼
 Express API  (/api/*)
   routes → middleware (auth, role, validate, upload) → controllers → services → models
   │
   ▼
 MongoDB (Mongoose)         Local disk: /server/uploads (files)
```

## Backend layers (strict separation)
1. **routes/** – URL + middleware chain only. No logic.
2. **middleware/** – `auth` (verify JWT), `authorize(...roles)`, `validate` (express-validator result), `upload` (multer), `errorHandler`, `notFound`.
3. **controllers/** – parse request, call services/models, send response via consistent format.
4. **services/** – reusable business logic: `completeness.service`, `notification.service`, `activity.service`, `handoverAccess.service`.
5. **models/** – Mongoose schemas only.
6. **utils/** – `ApiError`, `asyncHandler`, `generateToken`.
7. **jobs/** – cron: deadline reminder job.
8. **seed/** – demo data script.

## Response format (all endpoints)
Success: `{ "success": true, "data": <any>, "message": "optional" }`
Error: `{ "success": false, "message": "Human readable", "errors": [{ "field": "x", "msg": "y" }] }`
List endpoints add `"pagination": { page, limit, total, pages }`.

## Frontend layers
- `api/` – axios instance + one file per resource (`handoverApi.js`...). Components never call axios directly.
- `context/` – `AuthContext` (user, token, login, logout, loading).
- `routes/` – `ProtectedRoute`, `RoleRoute`.
- `layouts/` – `PublicLayout` (landing/auth), `DashboardLayout` (sidebar + topbar).
- `pages/` – one per route.
- `components/` – reusable UI (Button, Card, Modal, Badge, ProgressBar, DataTable, EmptyState, Spinner, StatCard, etc.).
- `hooks/` – `useFetch`, `useDebounce` as needed.
- `utils/` – formatters, constants (status/priority color maps).

## Key flows

### Auth
Register/Login → server hashes/compares with bcrypt → returns `{token, user}` → client stores token in `localStorage` → axios interceptor adds `Authorization: Bearer <token>` → on 401 client clears token and redirects to `/login`. `GET /auth/me` restores session on refresh.

### Handover lifecycle
`draft` → (submit) `pending` → successor reviews → `accepted` or `rejected` (with comment). Rejected returns to editable state (outgoing revises and re-submits). `accepted` → `completed` automatically when all tasks are Completed (or manually by manager). See `BUSINESS_RULES.md`.

### Missing information detection
`completeness.service.calculate(handoverId)` loads handover + task count + document count, runs weighted checks, returns `{score, warnings[], breakdown[]}`. Recomputed on every read of a handover detail and on every change; the score is also cached on `handover.completenessScore` for list views/dashboard.

### Notifications
Created by `notification.service.create()` on events: handover assigned, handover submitted, accepted/rejected, task assigned, task deadline within 2 days, task overdue. Daily cron (08:00) scans tasks. Client polls `GET /notifications/unread-count` every 30s (no websockets).

### Activity log
Every important mutation calls `activity.service.log({user, handover, action, description})`. Shown on dashboard and admin monitor.

### Access control
- Handover visible to: its creator (outgoing), successor, managers of same org, admins.
- Edit: creator (while draft/rejected) + manager of org + admin.
- Review (accept/reject): successor only (admin override).
- Tasks: creator/manager/admin create/edit/delete; assignee may update status only.
- Admin routes: `admin` role only.

## Files and uploads
Multer saves to `server/uploads/<handoverId>/`. DB stores metadata (originalName, storedName, mimeType, size, category, uploadedBy). Downloads go through an authenticated endpoint (not public static) that checks handover access.

## Error handling
`asyncHandler` wraps controllers → thrown `ApiError(status, message)` → central `errorHandler` formats response. Mongoose validation/duplicate/cast errors are mapped to 400/409.

## Scalability notes (for report/viva)
Stateless API (horizontal scaling), indexes on foreign keys and status, pagination on lists, storage layer abstracted so S3 can replace local disk.
