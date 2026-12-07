# DATABASE_SCHEMA.md

MongoDB database: `udhs`. All schemas use `{ timestamps: true }`. IDs are ObjectId. Collections: users, organizations, handovers, tasks, documents, notifications, activities.

## 1. User
| Field | Type | Notes |
|---|---|---|
| name | String | required, 2–80 |
| email | String | required, unique, lowercase, valid email |
| password | String | required, min 8, bcrypt hash, `select:false` |
| role | String | enum `admin, manager, member`, default `member` |
| organization | ObjectId → Organization | optional |
| department | String | optional |
| designation | String | optional |
| phone | String | optional |
| isActive | Boolean | default true (inactive cannot log in) |
| lastLogin | Date | |

Methods: `comparePassword(plain)`. Pre-save hook hashes password if modified (salt rounds 10). Never return password.

## 2. Organization
| Field | Type | Notes |
|---|---|---|
| name | String | required, unique |
| type | String | enum `company, college, club, ngo, startup, government, other` |
| description | String | |
| website | String | |
| createdBy | ObjectId → User | |

## 3. Handover
| Field | Type | Notes |
|---|---|---|
| title | String | required |
| organization | ObjectId → Organization | required (or `organizationName` String fallback for users without org) |
| organizationName | String | required, display name |
| department | String | required (department or team) |
| outgoingPerson | { user: ObjectId→User, name, email, designation, lastWorkingDate } | name & email required; `user` set if account exists |
| successor | { user: ObjectId→User, name, email, designation, startDate } | `user` should be set so they can log in and review |
| description | String | required |
| responsibilities | [ { title (req), description, frequency (enum daily/weekly/monthly/quarterly/yearly/adhoc), priority (low/medium/high) } ] | embedded |
| contacts | [ { name (req), role, organization, email, phone, notes, relationship } ] | embedded |
| dependencies | [ { name (req), type (enum system/vendor/team/approval/tool/other), description, accessInfo, criticality (low/medium/high) } ] | embedded; NEVER store plain passwords, `accessInfo` is "how to request access" text |
| upcomingDeadlines | [ { title (req), date (req), description } ] | embedded |
| notes | String | instructions and notes |
| status | String | enum `draft, pending, accepted, rejected, completed`, default `draft` |
| review | { reviewedBy: ObjectId, comment: String, decision: accepted/rejected, reviewedAt: Date } | set on review |
| submittedAt, acceptedAt, completedAt | Date | |
| completenessScore | Number | 0–100 cached |
| createdBy | ObjectId → User | required |

Indexes: `{ createdBy:1 }`, `{ 'successor.user':1 }`, `{ organization:1, status:1 }`, text index on `title, description`.

"Completed tasks" and "pending tasks" are NOT embedded: they are **Task** documents linked by `handover`.

## 4. Task
| Field | Type | Notes |
|---|---|---|
| handover | ObjectId → Handover | required, indexed |
| title | String | required |
| description | String | |
| assignedTo | ObjectId → User | optional (usually successor) |
| assignedBy | ObjectId → User | |
| priority | String | enum `low, medium, high`, default medium |
| status | String | enum `Pending, In Progress, Completed`, default `Pending` |
| deadline | Date | optional |
| completedAt | Date | set when status → Completed |
| instructions | String | how to do it |
| reminderSent | Boolean | cron flag (reset when deadline changes) |

Indexes: `{ handover:1 }`, `{ assignedTo:1, status:1 }`, `{ deadline:1 }`.

## 5. Document
| Field | Type | Notes |
|---|---|---|
| handover | ObjectId → Handover | required, indexed |
| title | String | required |
| description | String | |
| category | String | enum `sop, policy, report, credentials-guide, contract, template, reference, other` |
| type | String | enum `file, procedure, link` |
| file | { originalName, storedName, mimeType, size, path } | for type `file` |
| content | String | for type `procedure` (rich/plain text instructions) |
| url | String | for type `link` |
| uploadedBy | ObjectId → User | |
| tags | [String] | |

So Documents handle uploads **and** stored procedures/resources.

## 6. Notification
| Field | Type | Notes |
|---|---|---|
| user | ObjectId → User | recipient, indexed |
| type | String | enum `handover_assigned, handover_submitted, handover_accepted, handover_rejected, task_assigned, task_due_soon, task_overdue, system` |
| title | String | |
| message | String | |
| link | String | client route e.g. `/handovers/:id` |
| handover | ObjectId | optional |
| task | ObjectId → Task | optional, used to identify reminder notifications |
| isRead | Boolean | default false |

Index `{ user:1, isRead:1, createdAt:-1 }`.

## 7. Activity
| Field | Type | Notes |
|---|---|---|
| user | ObjectId → User | actor |
| organization | ObjectId | optional, for admin filtering |
| handover | ObjectId | optional |
| action | String | enum including `handover_created, handover_updated, handover_submitted, handover_accepted, handover_rejected, handover_completed, handover_deleted, task_created, task_updated, task_deleted, document_uploaded, document_updated, document_deleted, user_registered, user_created, user_deleted, user_logged_in, user_logged_out, user_updated, password_changed, organization_created, organization_updated, role_changed` |
| description | String | human-readable |
| meta | Mixed | optional |

Index `{ createdAt:-1 }`, `{ handover:1 }`.

## Relationships
```
Organization 1—* User
Organization 1—* Handover
User 1—* Handover (createdBy / successor.user)
Handover 1—* Task, 1—* Document, 1—* Activity
User 1—* Notification
```
Deleting a handover cascades: delete its tasks, documents (and files on disk), related notifications.
