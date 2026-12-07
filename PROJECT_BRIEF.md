# PROJECT_BRIEF.md

## Title
Universal Digital Handover System (UDHS)

## Problem
Knowledge is lost when employees resign, students graduate, leaders change or responsibilities move. Information lives in personal documents, chats and people's memory. Successors inherit scattered files, unknown pending work and missing contacts.

## Goal
A digital platform to systematically transfer **responsibilities, operational knowledge, pending activities, dependencies and essential resources** to successors, ensuring **continuity** and **identifying missing information** automatically.

## Target organization types
Companies, colleges, technical clubs, NGOs, startups, government departments. (Stored as `organization.type` enum.)

## User roles
| Role | Description |
|---|---|
| `admin` | Platform administrator. Manages all users, orgs, handovers, roles. |
| `manager` | Organization leader. Sees all handovers in their organization, can create handovers and assign successors. |
| `member` | Regular user. Can be an outgoing person (creates handovers) and/or a successor (receives them). |

"Outgoing" and "Successor" are **per-handover relationships**, not account roles.

## Core features (must all be fully functional)
1. **Landing page**: hero, objectives, features, benefits, how it works, login/register CTAs.
2. **Authentication**: register, login, logout, JWT, bcrypt hashing, role-based access.
3. **Dashboard**: total / pending / completed handovers, assigned responsibilities (tasks), recent activities, missing-information alerts, charts.
4. **Create handover**: title, organization, department/team, outgoing person, successor, description, responsibilities, completed tasks, pending tasks, upcoming deadlines, contacts, dependencies, notes/instructions, document uploads.
5. **Task management**: add / edit / delete, assign to successor, deadline, priority, status (Pending, In Progress, Completed).
6. **Knowledge management**: upload documents, store operational procedures (SOPs), instructions/resources, organize by categories.
7. **Handover tracking**: progress, successor review, accept/reject with comments, completion percentage.
8. **Missing information detection**: auto-check essential fields, warnings for missing documents/contacts/responsibilities/pending tasks, completeness score (0–100).
9. **Notifications**: on new handover assignment; on pending tasks and approaching/overdue deadlines.
10. **Admin panel**: manage users, view all handovers, monitor activities, manage roles/permissions.

## Out of scope (do not build unless asked)
Real-time chat, email sending, payments, mobile native apps, AI features, SSO.

## Stretch (only after everything else is DONE)
Email notifications (nodemailer), export handover to PDF, 30/60/90-day follow-up checklist, Q&A thread between successor and outgoing person.

## Success criteria
- A user can register, create a handover, assign a successor; the successor logs in, is notified, reviews, accepts/rejects with comment.
- Completeness score and warnings update live as data is added.
- Admin can manage everything.
- Clean, responsive, modern SaaS UI. No console errors.
- Runs locally with documented commands; seed data loads with one command.
