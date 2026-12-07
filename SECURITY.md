# SECURITY.md

## Authentication
- Passwords: bcryptjs, 10 salt rounds, min length 8 (require letter + number). Never log or return hashes (`select:false`).
- JWT: signed with `JWT_SECRET` (env), payload `{ id, role }`, expiry `JWT_EXPIRES_IN`. Verify in `middleware/auth.js`, load user from DB each request, reject if missing or `isActive=false`.
- Client stores token in `localStorage` (acceptable for this academic project; mention httpOnly-cookie alternative in report).
- Generic login error ("Invalid email or password") to prevent user enumeration.
- Rate-limit `/auth/*`: 20 requests / 15 min / IP. Global limit: 300 / 15 min.

## Authorization
- `authorize('admin')` etc. middleware for role routes.
- Resource-level checks via `access.service.js` (`canView`, `canEdit`, `canReview`). Never trust IDs from client; always verify ownership/membership.
- Role can only be changed through admin endpoints; strip `role` from registration/profile bodies (mass-assignment protection).

## Input validation & sanitation
- express-validator on every POST/PUT; `validate` middleware returns 400 with field errors.
- `express-mongo-sanitize` against NoSQL injection; validate ObjectIds (`isMongoId`).
- Escape/trim strings; limit lengths; limit array sizes (e.g., ≤ 50 responsibilities).
- `express.json({ limit: '1mb' })`.
- React escapes output by default; never use `dangerouslySetInnerHTML`.

## File uploads
- Multer disk storage in `uploads/<handoverId>/`; random stored name (`crypto.randomUUID()` + safe ext) — never trust original filename for the path.
- Allowed MIME + extension pair: pdf, doc, docx, png, jpg, jpeg (optionally xlsx, txt). Reject others with 400.
- Size limit from `MAX_FILE_SIZE_MB` (default 10 MB); handle `LIMIT_FILE_SIZE` → 413.
- Files are NOT served statically; download only via `GET /documents/:id/download` after access check; set `Content-Disposition`.
- Delete file from disk when document or handover is deleted.

## HTTP hardening
- `helmet()`, CORS restricted to `CLIENT_URL`, `morgan` in dev, hide `x-powered-by`.
- Central error handler: no stack traces in production responses.

## Secrets & data
- `.env` git-ignored; `.env.example` committed with placeholders.
- Platform must not store raw credentials/passwords of external systems; only "how to request access" notes. Show warning in UI near dependency access field.
- Admin cannot delete themselves or demote, deactivate, or delete the last active admin.

## Checklist before finishing
- [ ] No secrets in repo  - [ ] All private routes behind `auth`  - [ ] Role checks tested with 3 roles
- [ ] Upload rejects .exe/.js  - [ ] Password never in any API response
