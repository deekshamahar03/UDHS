# PROGRESS_TRACKER.md

> The agent MUST update this file after every completed task. Format: `- [x] Task — YYYY-MM-DD — files touched — notes`.
> Status legend: ⬜ not started · 🟡 in progress · ✅ done · ⛔ blocked

**Current phase:** Phase 8
**Last updated:** 2026-12-07
**Next action:** Build the Vite/Tailwind frontend foundation and shared authenticated app shell.

## Phase overview
| # | Phase | Status |
|---|---|---|
| 0 | Prerequisites & project scaffolding | ✅ |
| 1 | Backend foundation (server, DB, middleware, utils) | ✅ |
| 2 | Authentication & users | ✅ |
| 3 | Organizations + Handover APIs | ✅ |
| 4 | Task APIs | ✅ |
| 5 | Document/Knowledge APIs + uploads | ✅ |
| 6 | Completeness engine, notifications, activities, dashboard, cron | ✅ |
| 7 | Admin APIs + seed script | ✅ |
| 8 | Frontend foundation (Vite, Tailwind, router, axios, auth context, UI kit) | ⬜ |
| 9 | Landing page + Login/Register | ⬜ |
| 10 | Dashboard layout + Dashboard page | ⬜ |
| 11 | Handover pages (list, wizard create/edit, detail, review) | ⬜ |
| 12 | Tasks, Knowledge Base, Notifications, Profile pages | ⬜ |
| 13 | Admin panel pages | ⬜ |
| 14 | Polish: responsive, states, accessibility, animations | ⬜ |
| 15 | Full testing & bug fixing (TESTING.md) | ⬜ |
| 16 | README, docs, deployment | ⬜ |
| 17 | Stretch features (optional) | ⬜ |

## Phase 0 — Scaffolding
- [x] Verify Node/npm and check local MongoDB availability; project docs already live in the current root — 2026-12-07 — `PROGRESS_TRACKER.md`, `FOLDER_STRUCTURE.md` — Node v26.14.0, npm 11.21.3; MongoDB port 27017 accepts connections.
- [x] Initialize Git and add `.gitignore`; retain the existing root `README.md` — 2026-12-07 — `.gitignore`, `README.md` — Git repository initialized; no existing README overwritten.
- [x] Create `server/` and `client/` scaffolding per `FOLDER_STRUCTURE.md` — 2026-12-07 — `server/`, `client/` — Required source directories created; app files are added in their assigned phases.
**Acceptance:** tree matches docs.

## Phase 1 — Backend foundation
- [x] `npm init`, install deps (TECH_STACK.md), scripts, `.env.example`, `.env` — 2026-12-07 — `server/package.json`, `server/package-lock.json`, `server/.env.example`, `server/.env` — `.env` is ignored; dependency audit reports no vulnerabilities.
- [x] `config/env.js`, `config/db.js` — 2026-12-07 — `server/src/config/env.js`, `server/src/config/db.js` — MongoDB connection confirmed.
- [x] `utils/ApiError.js`, `asyncHandler.js`, `generateToken.js`, `constants.js` — 2026-12-07 — `server/src/utils/` — Shared response/error primitives created.
- [x] `middleware/errorHandler.js`, `notFound.js`, `validate.js` — 2026-12-07 — `server/src/middleware/` — 404 and validation response format verified.
- [x] `app.js` (helmet, cors, json, sanitize, morgan, rate limit, `/api/health`), `server.js` — 2026-12-07 — `server/src/app.js`, `server/src/server.js` — Server started; health returned `{success:true,status:"ok"}`; 11 JavaScript files passed `node --check`.
**Acceptance:** server starts, Mongo connects, `/api/health` ok.

**Phase 1 acceptance:** `npm run dev` connected to local MongoDB; health endpoint returned ok; `npm audit` and `npm audit --omit=dev` report zero vulnerabilities. — 2026-12-07

## Phase 2 — Auth & users
- [x] Models: `User`, `Organization` — 2026-12-07 — `server/src/models/User.js`, `server/src/models/Organization.js` — Passwords hash with bcryptjs; JSON never exposes password.
- [x] `middleware/auth.js`, `authorize.js` — 2026-12-07 — `server/src/middleware/auth.js`, `server/src/middleware/authorize.js` — JWT is checked against active user and current DB role.
- [x] Auth validators, controller, routes (register/login/me/profile/change-password/logout) — 2026-12-07 — `server/src/validators/auth.validator.js`, `server/src/controllers/auth.controller.js`, `server/src/routes/auth.routes.js` — Generic login errors; profile role mass-assignment blocked.
- [x] `user.routes` search, `organization.routes` — 2026-12-07 — user/organization validators, controllers, routes, `server/src/routes/index.js` — Search capped at 10 and same-organization matches are prioritized.
- [x] Shared Activity model/service pulled forward to support required auth and organization audit records — 2026-12-07 — `server/src/models/Activity.js`, `server/src/services/activity.service.js`, `DATABASE_SCHEMA.md` — Register/login/logout/profile/password/organization mutations log activity.
**Acceptance:** TESTING.md "Auth" passes.

**Phase 2 acceptance:** API checks passed for registration, duplicate email, generic failed login, unauthenticated access, protected profile, password changes, user search, organization permissions, activity records, and password redaction. All 27 backend JavaScript files pass `node --check`; `npm audit` reports zero vulnerabilities. — 2026-12-07

## Phase 3 — Handovers
- [x] Models: `Handover`, `Activity`, `Notification` (Activity was introduced in Phase 2 for auth audit events) — 2026-12-07 — `server/src/models/Handover.js`, `server/src/models/Activity.js`, `server/src/models/Notification.js`.
- [x] `services/access.service.js`, `activity.service.js`, `notification.service.js` — 2026-12-07 — `server/src/services/` — Central access decisions and audit/notification creation.
- [x] Handover validators, controllers (CRUD, submit, review, complete), routes — 2026-12-07 — `server/src/validators/handover.validator.js`, `server/src/controllers/handover*.controller.js`, `server/src/routes/handover.routes.js`, `server/src/routes/index.js` — Lifecycle and role checks passed.
**Acceptance:** TESTING.md "Handovers" passes.

**Phase 3 acceptance:** Tested draft creation/listing, access isolation, missing-successor submission failure, submit notification, non-successor review denial, rejection comment requirement, reject/edit/resubmit/accept/complete transitions, and Activity records. All 35 backend source files pass `node --check`; npm audit is clean. — 2026-12-07

## Phase 4 — Tasks
- [x] Model `Task`; validators; controller; routes (`/handovers/:id/tasks`, `/tasks/:id`, `/tasks/my`) — 2026-12-07 — `server/src/models/Task.js`, `server/src/validators/task.validator.js`, `server/src/controllers/task.controller.js`, `server/src/routes/task.routes.js`, `server/src/routes/handover.routes.js`, `server/src/routes/index.js` — Role-aware task APIs and assignee search fields.
- [x] Auto-complete handover logic — 2026-12-07 — `server/src/controllers/task.controller.js`, `server/src/services/access.service.js`, `server/src/controllers/handover.controller.js` — Sets completion date after the last open task is completed.
**Acceptance:** "Tasks" passes.

**Phase 4 acceptance:** Verified task create/list/filter, handover visibility, assignee-only status updates, completedAt set/cleared, deadline reminder reset, task assignment notifications, and automatic handover completion. All 39 backend source files pass `node --check`; npm audit is clean. — 2026-12-07

## Phase 5 — Documents
- [x] Model `Document`; `middleware/upload.js`; controller; routes; download endpoint; knowledge base list — 2026-12-07 — `server/src/models/Document.js`, `server/src/middleware/upload.js`, `server/src/utils/fileStorage.js`, `server/src/validators/document.validator.js`, `server/src/controllers/document.controller.js`, `server/src/routes/document.routes.js`, `server/src/routes/index.js` — File paths are restricted to the configured upload directory and are never exposed in API responses.
- [x] Extend handover detail and cascade deletion for documents — 2026-12-07 — `server/src/controllers/handover.controller.js`, `server/src/middleware/validate.js`, `server/src/middleware/errorHandler.js` — Deleting a handover removes linked files, documents, tasks, and notifications.
**Acceptance:** "Documents" passes.

**Phase 5 acceptance:** Tested PDF upload/download, `.exe` rejection (400), >10 MB rejection (413), authentication/access checks, procedure and link creation, metadata editing, knowledge-base filters, document deletion, handover cascade cleanup, and absence of file paths in API data. All 45 server JavaScript files pass `node --check`; npm audit is clean. — 2026-12-07

## Phase 6 — Intelligence
- [x] `completeness.service.js` with weighted checks, warnings, level, breakdown, and score cache refresh after handover/task/document changes — 2026-12-07 — `server/src/services/completeness.service.js`, handover/task/document controllers.
- [x] Live completeness in handover detail, `/handovers/:id/completeness`, and submit warnings below score 50 — 2026-12-07 — `server/src/controllers/handover.controller.js`, `server/src/controllers/handoverLifecycle.controller.js`, `server/src/routes/handover.routes.js`.
- [x] Notification inbox/count/read/read-all/delete APIs and scoped dashboard stats — 2026-12-07 — `server/src/validators/notification.validator.js`, notification/dashboard controllers and routes, `server/src/routes/index.js`.
- [x] Daily `0 8 * * *` due-soon/overdue reminders with per-user/task/type daily deduplication — 2026-12-07 — `server/src/jobs/deadlineReminder.job.js`, `server/src/server.js`, `server/src/models/Notification.js`.
- [x] Document response shapes, score reminder task reference, and dashboard date window — 2026-12-07 — `DATABASE_SCHEMA.md`, `API_SPEC.md`, `FOLDER_STRUCTURE.md`.
**Acceptance:** "Completeness", "Notifications", "Dashboard" pass.

**Phase 6 acceptance:** Verified completeness weights/warnings (85-point fixture), level and live detail payload; task/document mutations refresh cached scores; low-score submit succeeds with warnings; reminder execution created 3 recipient notifications once and 0 on immediate rerun; notification list/count/read/read-all/delete and cross-user 404 isolation passed; manager dashboard returned organization handovers, task totals, overdue/upcoming tasks, missing-info alerts, and refreshed average scores. `/api/health` returned ok; all 52 backend JavaScript files passed `node --check`; `npm audit --omit=dev` reported zero vulnerabilities. — 2026-12-07

## Phase 7 — Admin + seed
- [x] Admin controller/routes and request validation, including password-safe responses and last-active-admin protection — 2026-12-07 — `server/src/controllers/admin.controller.js`, `server/src/routes/admin.routes.js`, `server/src/validators/admin.validator.js`, `server/src/routes/index.js`.
- [x] Admin handover deletion uses the existing safe cascade cleanup; admin create/update/delete actions are audited — 2026-12-07 — `server/src/controllers/admin.controller.js`, `server/src/controllers/handover.controller.js`, `server/src/models/Activity.js`, `DATABASE_SCHEMA.md`, `SECURITY.md`.
- [x] Reproducible `npm run seed` data per SEED_DATA.md — 2026-12-07 — `server/src/seed/seed.js` — Clears the seven documented collections; inserts seven users, three organizations, five handovers, 20 tasks, eight procedure/link documents, four unread notifications, and 30 activities.
**Acceptance:** `npm run seed` works; "Admin" passes. **Backend complete → commit.**

**Phase 7 acceptance:** `npm run seed` completed and printed all seven demo accounts; all seven logins worked with `Password@123` and responses omitted passwords. Seed counts and handover scores matched the documented intent (93 high, 37 low, 70 medium). Admin API checks passed for role protection (member/manager 403), overview counts and 14-day chart, filtered lists, user create/duplicate/update/deactivate/reactivate/delete, deactivated login rejection, last-admin and self-delete protection, and handover cascade deletion. All 56 backend JavaScript files passed `node --check`; `npm audit --omit=dev` reported zero vulnerabilities. The database was reseeded after tests to restore the clean demo state. — 2026-12-07

## Phase 8 — Frontend foundation
- [ ] Vite + Tailwind config (design tokens from UI_UX.md), Inter font
- [ ] `api/axios.js` + all api files; `AuthContext`; route guards; `App.jsx` router
- [ ] UI kit components (Button, Input, Card, Modal, Badge, ProgressBar, ScoreRing, Spinner, EmptyState, ConfirmDialog, Tabs, DataTable, Pagination, StatCard, Alert)
- [ ] `DashboardLayout` (Sidebar, Topbar, NotificationBell)

## Phase 9 — Landing + auth pages
- [ ] Landing sections; Login; Register; redirect logic

## Phase 10 — Dashboard
- [ ] StatCards, charts, alerts, activities, deadlines wired to `/dashboard/stats`

## Phase 11 — Handover pages
- [ ] List; Wizard create/edit with live completeness; Detail with tabs; review modal; submit/delete

## Phase 12 — Other user pages
- [ ] My Tasks; Knowledge Base; Notifications; Profile; 404

## Phase 13 — Admin pages
- [ ] Overview; Users (CRUD, roles); Handovers; Activity

## Phase 14 — Polish
- [ ] Responsive check 375/768/1280; skeletons; toasts; a11y; animations

## Phase 15 — Testing
- [ ] Run full TESTING.md and E2E script; fix all bugs

## Phase 16 — Docs & deploy
- [ ] README with screenshots; deploy per SETUP_AND_DEPLOYMENT.md

## Phase 17 — Stretch (only if all above ✅)
- [ ] 30/60/90-day follow-ups · [ ] Q&A thread · [ ] PDF export · [ ] Email notifications

---
**Phase 0 acceptance:** The current root contains the project documentation and Git repository; backend and frontend scaffold directories match the documented layout. — 2026-12-07

## Decisions Log
| Date | Decision | Reason |
|---|---|---|
| — | Use `bcryptjs` instead of `bcrypt` | Avoid native build errors on Windows |
| — | Tailwind v3.4 | Simpler setup than v4 for beginners |
| 2026-12-07 | Use the current project folder as the root instead of creating a nested `udhs/` folder | Project documents are already in the current folder and the user explicitly requested no nested duplicate. |
| 2026-12-07 | Pin backend dependency majors compatible with Node.js 18 | Latest Mongoose and dotenv majors require newer Node versions than the documented minimum. |
| 2026-12-07 | Use node-cron 4 instead of 3 | node-cron 3 pulls a moderate uuid security advisory; node-cron 4 retains the required scheduling API. |
| 2026-12-07 | Add `organization.validator.js` to the documented server structure | Organization create/update endpoints need resource-specific input validation without mixing it into unrelated validators. |
| 2026-12-07 | Implement the Activity model/service in Phase 2 as a shared prerequisite | The documented auth and organization endpoints must log mutations before Phase 3 uses the same service for handovers. Added explicit action values to `DATABASE_SCHEMA.md`. |
| 2026-12-07 | Add `handover_completed` as an Activity action | Completion is a distinct lifecycle event and needs an accurate audit record. |
| 2026-12-07 | Split lifecycle handlers into `handoverLifecycle.controller.js` | Keep controller files readable and within the project’s approximate 300-line guideline. |
| 2026-12-07 | Add document-specific validation and shared safe file-path utilities to the documented structure | Upload/download and cascade deletion must share file path checks without duplicating path security logic. |
| 2026-12-07 | Add `document_updated` as an Activity action | Document metadata/content changes need a distinct audit event. |
| 2026-12-07 | Add optional `Notification.task` and `notification.validator.js` | Reminder deduplication needs a stable task reference, and notification API inputs need their own documented validation module. |
| 2026-12-07 | Define dashboard collection sizes and a 7-day upcoming-deadline window | The dashboard contract names these collections but does not define item shapes or a date range; document a bounded, predictable response for the client. |
| 2026-12-07 | Add admin-specific validation and user create/delete Activity actions | Keep admin request rules isolated and retain accurate audit events for admin-managed accounts. |
| 2026-12-07 | Define admin list/overview response shapes and last-active-admin protection | The admin endpoints were named but their aggregation/list response details and protection against removing the final active administrator needed to be explicit. |

## Known Issues / Blockers
- Frontend, seed/admin features, full local demo, and deployment instructions remain unfinished in their later phases.

## Session Log
- 2026-12-07 — Completed Phase 6 completeness, notifications, dashboard, and deadline reminders; verified with local MongoDB/API integration checks. Next: Phase 7 admin APIs and seed script.
- 2026-12-07 — Completed Phase 7 admin APIs and seed data; verified all demo accounts and admin permissions. Next: Phase 8 frontend foundation.
