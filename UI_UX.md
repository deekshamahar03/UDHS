# UI_UX.md

Goal: modern SaaS look (think Linear / Notion / Stripe dashboard). Clean, airy, professional. Blue + white + light-gray.

## Design tokens (Tailwind config `theme.extend`)
```
colors.primary: 50 #eff6ff, 100 #dbeafe, 200 #bfdbfe, 300 #93c5fd, 400 #60a5fa,
                500 #3b82f6, 600 #2563eb (main), 700 #1d4ed8, 800 #1e40af, 900 #1e3a8a
colors.surface: #ffffff   colors.canvas: #f8fafc (page bg)   border: #e2e8f0
text: heading slate-900, body slate-600, muted slate-400
Semantic: success emerald-500/50, warning amber-500/50, danger red-500/50, info sky-500/50
Font: "Inter" (Google Fonts), weights 400/500/600/700
Radius: cards rounded-xl (12px), buttons/inputs rounded-lg (8px)
Shadow: shadow-sm default cards; shadow-md on hover; focus ring ring-2 ring-primary-500/40
Spacing: 4/8 pt grid; page padding p-4 md:p-6 lg:p-8; max content width 1280px
```

## Status & priority color map (put in `utils/constants.js`)
- Handover: draft=slate, pending=amber, accepted=blue, rejected=red, completed=green
- Task: Pending=slate, In Progress=blue, Completed=green
- Priority: low=slate, medium=amber, high=red
- Score: poor=red, fair=amber, good=blue, excellent=green

## Layouts
**Public:** sticky top navbar (logo, links, Login ghost button, Get Started primary button), footer.
**Dashboard:** left sidebar (260px desktop, collapsible icon rail on tablet, off-canvas drawer with hamburger on mobile) + topbar (page title, global search optional, notification bell with unread badge + dropdown, user avatar menu: Profile, Logout) + scrollable content on `bg-canvas`.

Sidebar items (lucide icons): Dashboard (LayoutDashboard), Handovers (ArrowRightLeft), My Tasks (CheckSquare), Knowledge Base (BookOpen), Notifications (Bell), Profile (User). Admin section (admin only): Overview, Users, All Handovers, Activity. Active item: primary-50 bg, primary-700 text, left accent bar.

## Pages
1. **Landing (`/`)**: sections in order: Navbar → Hero (headline "Never lose knowledge when people move on.", subtext, primary CTA "Get Started Free", secondary "Login", dashboard preview mockup built with divs/SVG, subtle blue gradient blob background) → Trusted-by/Audience row (Companies, Colleges, Clubs, NGOs, Startups, Government) → Problem/Objectives (3 cards) → Features grid (6–8 cards with icons) → How it works (4 numbered steps: Create → Assign → Review → Continue) → Benefits (stats band) → CTA banner → Footer.
2. **Login / Register**: split layout, left brand panel with gradient + benefits, right form card. Inline validation, show/hide password, loading spinner on button, error alert. Register has org name + type select.
3. **Dashboard**: greeting; 4 StatCards (Total, Pending, Completed, My Tasks) with icon + trend color; row: Handover status donut/bar chart (recharts) + Tasks by priority chart; "Missing information alerts" card (list with warning icons and score ring, link to handover); "Recent activities" timeline; "Upcoming deadlines" list; quick action button "New Handover".
4. **Handovers list**: filter tabs (All / Outgoing / Incoming), status filter, search, table on desktop (title, org/dept, successor, status badge, completeness ScoreRing, progress bar, updated) → cards on mobile; pagination; empty state with CTA.
5. **Create/Edit Handover**: multi-step wizard with stepper and sticky bottom action bar (Back / Save draft / Next): ① Basic info ② People (outgoing + successor with user search) ③ Responsibilities ④ Tasks & deadlines ⑤ Contacts & dependencies ⑥ Documents & notes ⑦ Review & submit. Right-side live **Completeness panel** (ring + warnings) on desktop. Dynamic add/remove rows for list sections.
6. **Handover Detail**: header (title, org, status badge, actions: Edit, Submit, Delete / Accept, Reject for successor), progress stepper, score ring + progress; tabs: Overview, Responsibilities, Tasks, Contacts & Dependencies, Documents, Activity. Review modal with comment textarea. Rejection comment displayed in a banner.
7. **My Tasks**: table/kanban-lite grouped by status, filters, quick status dropdown, overdue highlighted red.
8. **Knowledge Base**: category chips, search, grid of document cards (icon by file type, category badge, download, view procedure), upload via handover.
9. **Notifications**: list with unread dot, icons by type, mark read/all read.
10. **Profile**: edit details, change password.
11. **Admin**: Overview (stat cards + charts), Users (table, search, role select, active toggle, create/edit modal, delete confirm), All Handovers (table + delete), Activity (filterable log table).
12. **404 page**.

## Component conventions
- Button variants: primary, secondary (white/border), ghost, danger; sizes sm/md/lg; `loading` prop shows spinner and disables.
- Inputs: label above, helper/error text below (red), icon slot.
- Modal: backdrop blur, ESC to close, focus trap basic, scroll inside.
- Tables: sticky header, zebra hover `hover:bg-slate-50`, horizontally scrollable on mobile.
- ScoreRing: SVG circular progress with center number.
- Every data view must have **4 states**: loading (skeleton/spinner), error (alert with retry), empty (illustration/icon + CTA), success.
- Toasts (react-hot-toast): top-right; success green, error red, for every mutation.
- Confirm destructive actions with ConfirmDialog.
- Accessibility: semantic HTML, labels, aria-labels on icon buttons, visible focus, contrast AA.

## Responsiveness
Breakpoints: mobile <640, tablet 640–1024, desktop >1024. Grids: 1 col → 2 (md) → 4 (lg) for stats. Tables convert to cards on mobile. Touch targets ≥ 40px.

## Micro-interactions
Hover lift on cards (`transition`, `hover:shadow-md`), button press scale, animated progress bars, fade-in on page load (simple CSS keyframes), skeleton shimmer.

## Don'ts
No default browser look, no inline unstyled HTML, no purple/neon themes, no cluttered pages, no lorem ipsum in the final UI.
