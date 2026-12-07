# SEED_DATA.md

`npm run seed` (in `/server`) must: connect DB → **wipe all 7 collections** → insert the data below → print the login table → exit. Passwords hashed via model hook (use `User.create`, not `insertMany`, so hashing runs).

## Organizations
1. **TechNova Solutions** — type `company`
2. **SRM Institute of Technology** — type `college`
3. **GreenFuture Foundation** — type `ngo`

## Users (all password `Password@123`)
| Name | Email | Role | Org | Designation |
|---|---|---|---|---|
| Admin User | admin@udhs.com | admin | TechNova | System Administrator |
| Priya Sharma | manager@udhs.com | manager | TechNova | Engineering Manager |
| Rahul Verma | rahul@udhs.com | member | TechNova | Senior Developer (outgoing) |
| Anita Desai | anita@udhs.com | member | TechNova | Developer (successor) |
| Karthik R | karthik@udhs.com | member | SRM | Tech Club President (outgoing) |
| Meera Iyer | meera@udhs.com | member | SRM | Tech Club Vice President (successor) |
| Sanjay Gupta | sanjay@udhs.com | member | GreenFuture | Program Coordinator |

## Handovers (create via code, then compute completeness for each)
1. **"Backend Services Ownership — Rahul → Anita"** (TechNova, Engineering) — status `pending`, **high completeness (~90)**: 4 responsibilities, 3 contacts, 3 dependencies (AWS account, Jenkins CI, Payments vendor), notes, 3 documents (2 procedure + 1 link), 5 tasks (2 completed, 2 pending with deadlines, 1 in progress). Creator Rahul, successor Anita.
2. **"Tech Club Leadership Transition 2026–27"** (SRM, Technical Club) — status `draft`, **low completeness (~35)**: 1 responsibility, 0 contacts, no dependencies, no documents, 2 tasks without deadlines. Creator Karthik, successor Meera. (Shows warnings.)
3. **"Volunteer Program Coordination"** (GreenFuture, Programs) — status `accepted`, medium completeness (~70): all tasks assigned, 1 overdue, 1 due in 2 days (to trigger notifications). Creator Sanjay, successor Priya.
4. **"Q3 Release Management"** (TechNova) — status `rejected` with review comment "Please add vendor contacts and deployment checklist." Creator Rahul, successor Anita.
5. **"Legacy CRM Migration"** (TechNova) — status `completed`, all tasks Completed.

## Also seed
- ≥ 20 tasks across handovers with mixed statuses/priorities.
- ≥ 8 documents (procedure/link types only; no real files needed, `type:'procedure'` or `'link'`).
- Notifications: unread ones for Anita (handover assigned, task due soon), Meera, Priya.
- ≥ 25 activities spread across last 14 days for dashboard/admin charts.

## Console output at end
```
Seed complete. Demo logins (password: Password@123):
admin@udhs.com (admin) | manager@udhs.com (manager) | rahul@udhs.com | anita@udhs.com ...
```
