# AGENTS.md — Master Instructions for the Coding Agent

> READ THIS FILE FIRST, EVERY SESSION. It is the entry point to all project context.

## Project
**Universal Digital Handover System (UDHS)** — a full-stack MERN web app that lets outgoing people (employees, club leads, NGO coordinators, student leaders) transfer responsibilities, knowledge, pending tasks, dependencies and resources to successors, while automatically detecting missing information.

The developer is a **beginner BE CSE student**. Explain steps in simple language and give exact terminal commands (VS Code terminal, Windows-friendly).

## Documentation map (source of truth)
| File | Purpose | Read when |
|---|---|---|
| `PROJECT_BRIEF.md` | Requirements, users, scope | Start, and when unsure what to build |
| `TECH_STACK.md` | Exact libraries and versions | Before installing anything |
| `ARCHITECTURE.md` | System design, request flow, layers | Before designing any module |
| `FOLDER_STRUCTURE.md` | Exact file/folder layout | Before creating any file |
| `DATABASE_SCHEMA.md` | All Mongoose models | Before touching models/queries |
| `API_SPEC.md` | Every REST endpoint, request/response | Before writing routes or frontend API calls |
| `BUSINESS_RULES.md` | Status flows, completeness score, notifications, permissions | Before writing logic |
| `UI_UX.md` | Design system, pages, components | Before writing any frontend |
| `SECURITY.md` | Auth, uploads, validation rules | Before auth/upload/validation code |
| `CODING_STANDARDS.md` | Naming, patterns, error handling | Always |
| `SEED_DATA.md` | Demo data to insert | When writing the seed script |
| `TESTING.md` | Manual + automated test checklist | After each phase |
| `SETUP_AND_DEPLOYMENT.md` | Run locally and deploy | Setup and final phase |
| `PROGRESS_TRACKER.md` | Live status of every task | **Start and end of every session** |

## Non-negotiable rules
1. **Never invent** endpoints, fields, folders or libraries. If it is not in the docs, update the doc first (and log it in `PROGRESS_TRACKER.md` under "Decisions Log"), then code.
2. **Follow phases in order** (see `PROGRESS_TRACKER.md`). Do not start a phase until the previous phase's acceptance checks pass.
3. **Update `PROGRESS_TRACKER.md`** after finishing each task: tick the box, add date, files touched, and any known issues.
4. **No fake data in core features.** All data comes from MongoDB through the REST API. Demo data only via `npm run seed`.
5. **Every button and form must work end to end** (UI → API → DB → UI update). No dead buttons.
6. **Keep frontend API paths, backend routes and `API_SPEC.md` identical.** If one changes, change all three.
7. **After each phase**: run the app, fix all console/terminal errors, and run the checks in `TESTING.md`.
8. **Never commit secrets.** Use `.env` (git-ignored) and keep `.env.example` updated.
9. **Small, complete files.** Every file must be fully written with all imports. No `...` placeholders or "rest of code here".
10. **Ask before big deviations** (changing stack, DB, auth method). Small fixes are fine; log them.
11. Network may be limited in some environments: if a package install fails, report it clearly and suggest the fix rather than skipping silently.

## Session routine
**Start:** read `AGENTS.md` → `PROGRESS_TRACKER.md` → the docs relevant to the current task.
**During:** build one task at a time, run it, verify.
**End:** update `PROGRESS_TRACKER.md`, summarize what was done and what is next, in simple language, with commands the user should run.

## Definition of Done (per feature)
- Backend route implemented, validated, authorized, documented in `API_SPEC.md`.
- Frontend page/component wired with loading, error, empty and success states.
- Works on mobile, tablet and desktop widths.
- Manually tested using `TESTING.md`.
- Tracker updated.
