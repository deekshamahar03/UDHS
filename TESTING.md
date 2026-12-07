# TESTING.md

Run after every phase. Use browser + Postman/Thunder Client (VS Code extension) + browser DevTools console.

## Phase checks
**Backend setup:** `npm run dev` prints "Server running on 5000" and "MongoDB connected". `GET /api/health` returns ok.
**Auth:** register → 201 token; duplicate email → 409; wrong password → 401; `/auth/me` without token → 401; password never in response.
**Handovers:** create (draft); list shows only accessible; other user's `GET /:id` → 403; submit without successor → 400; submit → successor gets notification; review as non-successor → 403; reject without comment → 400.
**Tasks:** create/update/delete; assignee can only change status; completing sets `completedAt`; all tasks completed + accepted → handover auto `completed`.
**Documents:** upload pdf ok; .exe rejected; >10MB → 413; download requires auth/access; delete removes file from `uploads/`.
**Completeness:** empty handover score low with all warnings; adding each section raises score as per BUSINESS_RULES weights; seeded handover #1 ≈ 90.
**Notifications:** bell count updates (≤30s); mark read / read-all work.
**Dashboard:** numbers equal DB counts; charts render; alerts show low-score handovers.
**Admin:** member gets 403 on `/api/admin/*`; admin can change role/deactivate user; deactivated user cannot log in; cannot delete self.

## Frontend UI checklist
- [ ] Landing sections render, nav links and CTAs work
- [ ] Register/Login/Logout; refresh keeps session; protected route redirects to /login
- [ ] Wizard saves draft, validates, shows live completeness
- [ ] Every table has loading, empty, error states
- [ ] Toast on every create/update/delete
- [ ] Responsive at 375px, 768px, 1280px (sidebar drawer works on mobile)
- [ ] No console errors/warnings, no failed network calls
- [ ] Keyboard: Tab order sane, modals close with ESC

## Role test accounts
admin@udhs.com / manager@udhs.com / rahul@udhs.com / anita@udhs.com (pw `Password@123`). Test each of the 3 roles against the permission matrix in BUSINESS_RULES.md.

## End-to-end demo script (must work flawlessly)
1. Login as rahul → Create handover for anita → add responsibilities, tasks, contacts, dependency, upload PDF → see score rise → Submit.
2. Login as anita → bell shows notification → open handover → review → Accept with comment → update task status.
3. Login as admin → Admin Overview → change a user's role → view activity log.
4. Login as karthik → see low-score warnings on draft handover.

## Common errors and fixes
| Error | Fix |
|---|---|
| `ECONNREFUSED` Mongo | Start MongoDB service or use Atlas URI; check `MONGO_URI` |
| CORS error | `CLIENT_URL` must match Vite URL exactly; restart server |
| `Cannot find module` | Check relative path/filename case; run `npm install` |
| 401 on every call | Token missing; check axios interceptor and localStorage key `udhs_token` |
| Tailwind classes not applied | `content` globs in `tailwind.config.js`; `@tailwind` directives in `index.css`; restart Vite |
| Port in use | Change `PORT` or kill process |
| Upload fails | Field name must be `file`; use `FormData`; don't set Content-Type manually |

## Optional automated tests (stretch)
Jest + Supertest for auth and handover routes using a test DB.
