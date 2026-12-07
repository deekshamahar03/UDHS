# FOLDER_STRUCTURE.md

Create exactly this layout inside the already-open project folder. Do not create a nested duplicate project folder.

```
udhs/
├── AGENTS.md  PROJECT_BRIEF.md  TECH_STACK.md  ARCHITECTURE.md
├── FOLDER_STRUCTURE.md  DATABASE_SCHEMA.md  API_SPEC.md  BUSINESS_RULES.md
├── UI_UX.md  SECURITY.md  CODING_STANDARDS.md  SEED_DATA.md
├── TESTING.md  SETUP_AND_DEPLOYMENT.md  PROGRESS_TRACKER.md
├── README.md
├── .gitignore
│
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── .env                      (git-ignored)
│   ├── uploads/                  (git-ignored, .gitkeep inside)
│   └── src/
│       ├── server.js             # connect DB, start app, start cron
│       ├── app.js                # express app, middleware, route mounting
│       ├── config/
│       │   ├── db.js
│       │   └── env.js
│       ├── models/
│       │   ├── User.js
│       │   ├── Organization.js
│       │   ├── Handover.js
│       │   ├── Task.js
│       │   ├── Document.js
│       │   ├── Notification.js
│       │   └── Activity.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── organization.controller.js
│       │   ├── handover.controller.js
│       │   ├── handoverLifecycle.controller.js
│       │   ├── task.controller.js
│       │   ├── document.controller.js
│       │   ├── notification.controller.js
│       │   ├── dashboard.controller.js
│       │   └── admin.controller.js
│       ├── routes/
│       │   ├── index.js          # mounts all routers under /api
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   ├── organization.routes.js
│       │   ├── handover.routes.js
│       │   ├── task.routes.js
│       │   ├── document.routes.js
│       │   ├── notification.routes.js
│       │   ├── dashboard.routes.js
│       │   └── admin.routes.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── authorize.js
│       │   ├── validate.js
│       │   ├── upload.js
│       │   ├── errorHandler.js
│       │   └── notFound.js
│       ├── validators/           # express-validator chains per resource
│       │   ├── auth.validator.js
│       │   ├── document.validator.js
│       │   ├── organization.validator.js
│       │   ├── admin.validator.js
│       │   ├── notification.validator.js
│       │   ├── handover.validator.js
│       │   ├── task.validator.js
│       │   └── user.validator.js
│       ├── services/
│       │   ├── completeness.service.js
│       │   ├── notification.service.js
│       │   ├── activity.service.js
│       │   └── access.service.js
│       ├── jobs/
│       │   └── deadlineReminder.job.js
│       ├── utils/
│       │   ├── ApiError.js
│       │   ├── asyncHandler.js
│       │   ├── generateToken.js
│       │   ├── fileStorage.js
│       │   └── constants.js
│       └── seed/
│           └── seed.js
│
└── client/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx               # router definition
        ├── index.css             # tailwind directives + base styles
        ├── api/
        │   ├── axios.js
        │   ├── authApi.js
        │   ├── handoverApi.js
        │   ├── taskApi.js
        │   ├── documentApi.js
        │   ├── notificationApi.js
        │   ├── dashboardApi.js
        │   ├── userApi.js
        │   └── adminApi.js
        ├── context/
        │   └── AuthContext.jsx
        ├── routes/
        │   ├── ProtectedRoute.jsx
        │   └── RoleRoute.jsx
        ├── layouts/
        │   ├── PublicLayout.jsx
        │   └── DashboardLayout.jsx
        ├── components/
        │   ├── ui/               # Button, Input, Select, Textarea, Card, Modal, Badge,
        │   │                     # ProgressBar, ScoreRing, Spinner, EmptyState, ConfirmDialog,
        │   │                     # Tabs, DataTable, Pagination, StatCard, Alert
        │   ├── layout/           # Sidebar, Topbar, NotificationBell, UserMenu
        │   ├── landing/          # Hero, Features, HowItWorks, Benefits, Footer, Navbar
        │   ├── handover/         # HandoverForm, ResponsibilityList, ContactList,
        │   │                     # DependencyList, CompletenessPanel, ReviewPanel, StatusBadge
        │   ├── task/             # TaskForm, TaskTable, TaskCard
        │   └── document/         # UploadDropzone, DocumentList
        ├── pages/
        │   ├── Landing.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── HandoverList.jsx
        │   ├── HandoverCreate.jsx
        │   ├── HandoverEdit.jsx
        │   ├── HandoverDetail.jsx
        │   ├── MyTasks.jsx
        │   ├── KnowledgeBase.jsx
        │   ├── Notifications.jsx
        │   ├── Profile.jsx
        │   ├── NotFound.jsx
        │   └── admin/
        │       ├── AdminOverview.jsx
        │       ├── AdminUsers.jsx
        │       ├── AdminHandovers.jsx
        │       └── AdminActivity.jsx
        ├── hooks/
        │   └── useFetch.js
        └── utils/
            ├── constants.js      # status, priority, category enums + colors
            └── format.js
```

## Rules
- File names: React components `PascalCase.jsx`; everything else `camelCase.js` or `name.type.js` on server.
- Do not create files outside this tree without adding them here first.
- `.gitignore` must include: `node_modules`, `.env`, `server/uploads/*` (keep `.gitkeep`), `dist`.
