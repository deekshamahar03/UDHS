# API_SPEC.md

Base URL: `/api`. Auth: `Authorization: Bearer <JWT>` unless marked **Public**. Response format in `ARCHITECTURE.md`. Roles: A=admin, M=manager, U=member (any logged in = "Auth").

## Auth
| Method | Path | Access | Body / Notes |
|---|---|---|---|
| POST | /auth/register | Public | `{name,email,password,organizationName?,organizationType?}` → creates user (role `member`; if `organizationName` given find-or-create Organization). Returns `{token,user}` |
| POST | /auth/login | Public | `{email,password}` → `{token,user}`; rejects inactive |
| GET | /auth/me | Auth | current user (populated organization) |
| PUT | /auth/profile | Auth | `{name,phone,department,designation}` |
| PUT | /auth/change-password | Auth | `{currentPassword,newPassword}` |
| POST | /auth/logout | Auth | stateless; logs activity, client deletes token |

## Users
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | /users/search?q= | Auth | find users (name/email) for successor/assignee pickers; same org first; returns `{_id,name,email,designation}` max 10 |

## Organizations
| GET | /organizations | Auth | list (admin all; others own) |
| POST | /organizations | A | create |
| PUT | /organizations/:id | A,M(own) | update |

## Handovers
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | /handovers | Auth | query: `status, search, role=outgoing|successor|all, page, limit, sort`. Returns only handovers user can access |
| POST | /handovers | Auth | create (status `draft`). `createdBy` = me. Body per DATABASE_SCHEMA. Notifies nothing until submitted |
| GET | /handovers/:id | Access | full detail + `tasks` summary + `documents` + live `completeness` object + `taskProgress` |
| PUT | /handovers/:id | Creator/M/A | edit while `draft` or `rejected` (M/A anytime) |
| DELETE | /handovers/:id | Creator(draft only)/M/A | cascade delete |
| POST | /handovers/:id/submit | Creator/M/A | draft/rejected → pending. Requires successor.user. Notifies successor. Warns (does not block) if score < 50 and returns `warnings` |
| POST | /handovers/:id/review | Successor/A | `{decision:'accepted'|'rejected', comment}`; comment required when rejected. Only from `pending`. Notifies creator |
| POST | /handovers/:id/complete | M/A/Creator | mark completed (only from accepted) |
| GET | /handovers/:id/completeness | Access | `{score, level, warnings[], breakdown[]}` |
| GET | /handovers/:id/activities | Access | activity timeline |

## Tasks
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | /handovers/:handoverId/tasks | Access | filters `status, priority` |
| POST | /handovers/:handoverId/tasks | Creator/M/A | `{title,description,assignedTo,priority,deadline,status,instructions}`; notifies assignee |
| PUT | /tasks/:id | Creator/M/A (all fields); assignee (status only) | |
| DELETE | /tasks/:id | Creator/M/A | |
| GET | /tasks/my | Auth | tasks assigned to me; filters `status`, `overdue=true` |

## Documents / Knowledge
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | /handovers/:handoverId/documents | Access | filter `category` |
| POST | /handovers/:handoverId/documents | Creator/M/A | `multipart/form-data` (field `file`) for type file; or JSON for `procedure`/`link`. Fields: `title,description,category,type,content,url,tags` |
| PUT | /documents/:id | Creator/M/A | metadata/content update |
| DELETE | /documents/:id | Creator/M/A | removes file from disk too |
| GET | /documents/:id/download | Access | streams file with auth check |
| GET | /documents | Auth | knowledge base: all docs from accessible handovers; filters `category, search, type` |

Upload limits: ≤ `MAX_FILE_SIZE_MB`; allowed: pdf, doc, docx, png, jpg/jpeg, (optional xlsx, txt). See SECURITY.md.

## Notifications
| GET | /notifications | Auth | paginated, filter `unread=true`; latest first; returns `data[]` and `pagination:{page,limit,total,pages}` |
| GET | /notifications/unread-count | Auth | `data:{count}` |
| PUT | /notifications/:id/read | Auth | marks only the signed-in user's notification read |
| PUT | /notifications/read-all | Auth | marks all unread notifications for the signed-in user read |
| DELETE | /notifications/:id | Auth | deletes only the signed-in user's notification |

## Dashboard
| GET | /dashboard/stats | Auth | `{totalHandovers, pendingHandovers, completedHandovers, draftHandovers, assignedTasks:{total,pending,inProgress,completed,overdue}, avgCompleteness, statusBreakdown[], tasksByPriority[], recentActivities[], missingInfoAlerts[], upcomingDeadlines[]}` scoped to the user (M sees org-wide) |

Dashboard array item shapes:
- `statusBreakdown[]`: `{status, count}`; `tasksByPriority[]`: `{priority, count}`.
- `recentActivities[]`: the latest 10 accessible Activity records, with `user:{name,email}` and `handover:{title}` when those records still exist.
- `missingInfoAlerts[]`: `{handoverId, title, score, warnings[]}` for accessible handovers with score < 70 (top 5).
- `upcomingDeadlines[]`: up to 10 incomplete tasks due in the next 7 days, sorted by deadline, with `handover:{title}` and `assignedTo:{name,email}` when present.

## Admin (role A only)
| GET | /admin/overview | system counts, users by role, handovers by status/org type, activity per day (last 14 days) |
| GET | /admin/users | `search, role, isActive, page, limit` |
| POST | /admin/users | create user with role; password follows SECURITY.md rules |
| PUT | /admin/users/:id | update name/role/isActive/organization |
| DELETE | /admin/users/:id | cannot delete self or last active admin |
| GET | /admin/handovers | all handovers, filters `status, organization, search, page, limit` |
| DELETE | /admin/handovers/:id | cascades linked tasks, documents/files, and notifications |
| GET | /admin/activities | `page, limit, user, action` |

Admin response notes:
- List endpoints return `data[]` and `pagination:{page,limit,total,pages}`; list limits are capped at 50.
- Overview returns `counts:{users,organizations,handovers,tasks,documents,notifications,activities}`, `usersByRole[]:{role,count}`, `handoversByStatus[]:{status,count}`, `handoversByOrganizationType[]:{type,count}`, and `activityPerDay[]:{date,count}` for the last 14 UTC calendar days.
- Create/update user responses return the user without password fields. Admin user creation requires `name,email,password,role`; organization and profile fields are optional.

## Status codes
200 OK · 201 Created · 400 Validation · 401 Unauthenticated · 403 Forbidden · 404 Not found · 409 Conflict (duplicate email) · 413 File too large · 429 Rate limited · 500 Server.

## Health
`GET /api/health` → `{success:true, status:"ok"}` (Public).
