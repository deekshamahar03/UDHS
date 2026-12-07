# BUSINESS_RULES.md

## 1. Handover status flow
```
draft ──submit──▶ pending ──review(accepted)──▶ accepted ──complete──▶ completed
   ▲                 │
   └──── rejected ◀──┘ review(rejected, comment required)
```
- Only `draft` and `rejected` are editable by the creator. Managers/admins can edit anytime.
- `submit` requires: title, successor (registered user), and at least a description. Missing-info warnings are returned but do not block.
- `review` only by the successor (or admin) and only when `pending`.
- `rejected` → creator gets notification with the comment; can edit and re-submit.
- `complete` only from `accepted`. Auto-complete when accepted AND ≥1 task AND all tasks Completed (check after each task status change).

## 2. Completion percentage (progress)
`progress = completedTasks / totalTasks * 100` (0 if no tasks). Also show the status stepper (Draft → Pending review → Accepted → Completed).

## 3. Completeness score (0–100) — Missing information detection
Compute in `completeness.service.js`. Weighted checks:

| # | Check | Weight | Passes when | Warning text if failed |
|---|---|---|---|---|
| 1 | Basic info | 10 | title, org, department, outgoing, successor, description all non-empty | "Basic details are incomplete" |
| 2 | Responsibilities | 20 | ≥1 responsibility (full points ≥3; 1–2 gives 12) | "No responsibilities listed" |
| 3 | Tasks listed | 15 | ≥1 task total (full), and ≥1 pending task or all completed with ≥1 task | "No pending or completed tasks recorded" |
| 4 | Contacts | 15 | ≥1 contact (full ≥2; 1 gives 9) | "No important contacts added" |
| 5 | Dependencies | 10 | ≥1 dependency | "No dependencies documented" |
| 6 | Documents | 15 | ≥1 document (full ≥2; 1 gives 9) | "No supporting documents or procedures uploaded" |
| 7 | Notes & instructions | 5 | notes length ≥ 30 chars | "Notes and instructions are missing" |
| 8 | Task quality | 10 | every non-completed task has deadline AND assignee (proportional) | "N pending task(s) missing deadline or assignee" |

Extra warnings (no points, severity `info`/`warning`):
- Recurring responsibility with no linked procedure document.
- Contact with neither email nor phone.
- Task overdue.
- Dependency with criticality `high` and empty `accessInfo`.
- Upcoming deadlines list empty while pending tasks exist.

Return shape:
```json
{ "score": 72, "level": "good",
  "warnings": [{ "code": "NO_CONTACTS", "severity": "high|medium|low", "message": "...", "section": "contacts" }],
  "breakdown": [{ "key": "contacts", "label": "Contacts", "weight": 15, "earned": 9 }] }
```
Level: `<40 poor`, `40–69 fair`, `70–89 good`, `≥90 excellent`. Colors: red / amber / blue / green.

## 4. Notifications (events → recipients)
| Event | Recipient | Type |
|---|---|---|
| Handover submitted | successor | handover_assigned |
| Handover accepted/rejected | creator (+ managers optionally) | handover_accepted/rejected |
| Task created/assigned | assignee | task_assigned |
| Deadline in ≤ 2 days & not Completed | assignee (fallback: successor) | task_due_soon |
| Deadline passed & not Completed | assignee + creator | task_overdue (once per day max) |

Cron (`node-cron`, `0 8 * * *`): scan tasks with `deadline` within 2 days or overdue, skip duplicates (check existing notification for same task+type today). Also expose a dev-only `POST /api/admin/run-reminders` is NOT required; instead seed script includes overdue/due-soon tasks so alerts are visible.

## 5. Permissions matrix
| Action | admin | manager | member |
|---|---|---|---|
| View own handovers (created/successor) | ✔ | ✔ | ✔ |
| View all handovers of own org | ✔(all orgs) | ✔ | ✘ |
| Create handover | ✔ | ✔ | ✔ |
| Edit handover | ✔ | ✔ (org) | creator, draft/rejected only |
| Delete handover | ✔ | ✔ (org) | creator, draft only |
| Review handover | ✔ | ✘ unless successor | successor only |
| Manage tasks | ✔ | ✔ | creator; assignee can update status |
| Upload/delete documents | ✔ | ✔ | creator |
| Admin panel / user & role mgmt | ✔ | ✘ | ✘ |

## 6. Misc rules
- Register always gives role `member`. Only admin can change roles. First seeded user is admin.
- Email unique, case-insensitive.
- Task status `Completed` sets `completedAt`; leaving Completed clears it.
- Changing task `deadline` resets `reminderSent`.
- After any handover/task/document change, recompute and store `completenessScore`.
- Credentials: platform must never store raw passwords/secrets; `accessInfo` fields hold "who to ask / where to request access" text. Show a UI hint saying so.
- Every state-changing action writes an Activity.
