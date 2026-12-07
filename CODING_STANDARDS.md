# CODING_STANDARDS.md

## General
- JavaScript only. Prefer `const`, arrow functions, async/await. No `var`. No unused variables/imports.
- Every file complete with imports and exports. No placeholders, no TODO stubs left behind.
- Meaningful names; functions do one thing. Add short comments explaining *why*, plus a brief header comment per file (the user is a beginner).
- Keep files under ~300 lines; split components/services if larger.
- Constants (status strings, roles, categories) defined once: server `src/utils/constants.js` (add to folder tree), client `src/utils/constants.js`, kept identical.

## Backend patterns
```js
// controller pattern
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
exports.getHandover = asyncHandler(async (req, res) => {
  const h = await Handover.findById(req.params.id);
  if (!h) throw new ApiError(404, 'Handover not found');
  if (!access.canView(req.user, h)) throw new ApiError(403, 'Not allowed');
  res.json({ success: true, data: h });
});
```
- Routes: `router.post('/', auth, validators.create, validate, controller.create)`.
- Never put logic in routes; never query DB in middleware except auth/user load.
- Use `.lean()` for read-only lists; use `select` and `populate` with limited fields.
- Pagination helper: `page` default 1, `limit` default 10, max 50.
- Return consistent JSON (see ARCHITECTURE.md). Use proper status codes.
- Use `process.env` only via `config/env.js`.
- Log activity + notification inside controllers through services.

## Frontend patterns
- Functional components + hooks. One component per file. Props destructured.
- Data fetching in pages via `api/*` functions; show Spinner/skeleton, error Alert, EmptyState.
- Handle errors: `toast.error(err.response?.data?.message || 'Something went wrong')`.
- Forms: controlled inputs, client-side validation mirroring server rules, disable submit while loading.
- Never hardcode API URLs; use `import.meta.env.VITE_API_URL`.
- Keep Tailwind class lists readable; extract repeated patterns into UI components (not `@apply` overload).
- Route guards: `ProtectedRoute` (needs token), `RoleRoute roles={['admin']}`.
- Use `key` props correctly; avoid index keys for reorderable lists with ids.

## Naming
- Models: singular PascalCase (`Handover`). Collections auto-pluralized.
- Routes: kebab/plural nouns (`/handovers`). Functions: verbNoun (`createHandover`).
- CSS: Tailwind utilities only; custom CSS limited to `index.css`.

## Git (suggest to user)
Commit after each phase: `git add . && git commit -m "Phase N: description"`. Branch optional.

## Error-proofing checklist for the agent
- Imports/exports match (CommonJS on server, ESM on client).
- Route paths identical in `API_SPEC.md`, server routes, client api files.
- Mongoose model names identical in `ref:` fields.
- Restart server after `.env` changes; Vite needs restart for env/config changes.
- CORS origin equals the Vite URL.
