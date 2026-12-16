# IT Asset & Equipment Management System — UI Design System
**Version:** 2.0 | **Author:** Durgesh Gupta | **Stack:** React, Vite, JavaScript, Tailwind, shadcn/ui, Lucide
## 1. Design Goals
- Clean, professional, enterprise SaaS interface.
- Prioritize clarity, hierarchy, workflow efficiency, and readability.
- Keep behavior consistent across every module.
- Use reusable components and centralized tokens.
- Support roles, mobile layouts, keyboard use, and accessibility.
- Avoid gradients, heavy shadows, excess rounding, and decorative clutter.
- Never communicate status or actions by color alone.
## 2. Roles
| Area        | Admin | IT Manager      | IT Support        | Employee        |
|-------------|:-----:|:---------------:|:-----------------:|:---------------:|
| Dashboard   |  Yes  |       Yes       |        Yes        |       Yes       |
| Assets      | Full  |      Full       |    View/update    |       No        |
| Allocations | Full  | Manage/approve  |  Handover/return  |   Own only      |
| Requests    | Full  | Manage/approve  |     Assigned      | Create/view own |
| Maintenance | Full  | Assign/manage   |       Full        | Create/view own |
| Employees   | Full  |      View       |      Limited      |       No        |
| Reports     | Full  |       Yes       |      Limited      |       No        |
| Settings    | Full  |     Limited     |        No         | Profile only    |
Hide unauthorized navigation and show a clear permission state for direct route access.
## 3. Colors
- Primary `#4F46E5`, hover `#4338CA`, light `#EEF2FF`
- Secondary `#0891B2`, light `#ECFEFF`
- Success `#16A34A`, warning `#D97706`, danger `#DC2626`, info `#2563EB`
- Background `#F8FAFC`, surface `#FFFFFF`, border `#E2E8F0`
- Primary text `#0F172A`, secondary `#64748B`, muted `#94A3B8`
| Status               | Text      | Surface   |
|----------------------|-----------|-----------|
| Available/Approved   | `#166534` | `#DCFCE7` |
| Assigned/In Progress | `#1D4ED8` | `#DBEAFE` |
| Maintenance          | `#9A3412` | `#FFEDD5` |
| Pending              | `#92400E` | `#FEF3C7` |
| Rejected/Critical    | `#991B1B` | `#FEE2E2` |
| Retired/Closed       | `#475569` | `#F1F5F9` |
Use CSS variables or Tailwind theme tokens; never hard-code component colors.
## 4. Typography
Use Inter for all UI text.
| Style           | Size    | Line Height | Weight |
|-----------------|--------:|------------:|-------:|
| Page heading    | 28-32px |     36-40px |    700 |
| Section heading | 20-24px |     28-32px |    650 |
| Card heading    | 16-18px |        24px |    600 |
| Body            | 14-16px |     20-24px |    400 |
| Label           | 13-14px |        20px |    500 |
| Small/metadata  | 12-13px |     16-20px |    400 |
| KPI             | 28-30px |        36px |    700 |
- Use sentence case and tabular numerals.
- Use monospace only for asset IDs and serial numbers.
- Truncate long values with an accessible tooltip or detail view.
## 5. Spacing and Shape
- Spacing scale: 4, 8, 12, 16, 24, 32, 40, and 48px.
- Radius: 6px small, 8px medium, 12px large, 16px extra-large, and pill for badges.
- Card border: `1px solid #E2E8F0`.
- Card shadow: `0 1px 2px rgba(15,23,42,0.04)`.
- Desktop page padding: 24-32px; mobile: 16px.
- Use layout gaps instead of arbitrary spacer elements.
## 6. Application Shell
```text
HEADER:  Breadcrumb | Search | Notifications | Help | Profile
SIDEBAR: Logo | Role-aware navigation | Collapse
MAIN:    Page title | Primary action | Filters | Content
```
- Sidebar 256px, collapsed 72px, header 64px, content max 1440px.
- Desktop: expanded sidebar and multi-column forms.
- Laptop: compact or expanded sidebar.
- Tablet: icon sidebar or drawer.
- Mobile: drawer, stacked cards, and one-column forms.
- Tables scroll inside their container; prevent page-level overflow.
Navigation items: Dashboard, Asset Inventory, Allocations, Equipment Requests, Maintenance, Employees, Departments, Categories, Reports, and Settings. Include active, hover, focus, collapsed, and tooltip states.
## 7. Component Library
### Buttons
- Primary: one main action per surface.
- Secondary: alternative normal action.
- Outline: filters and lower-priority actions.
- Ghost: row actions and menus.
- Danger: destructive confirmation.
- Icon: only recognizable actions; include tooltip and label.
Heights: 32px compact, 40px default, 44px mobile. Implement hover, focus, active, disabled, and loading states.
### Forms
Create Input, PasswordInput, SearchInput, Select, MultiSelect, Textarea, DatePicker, Checkbox, RadioGroup, Switch, and FormField.
- Labels remain visible.
- Height: 40px desktop and 44px touch.
- Show border, visible focus ring, error icon, and associated error text.
- Never use placeholder as the label.
- Preserve values and focus the first invalid field.
### Data Display
- StatusBadge: text, semantic tint, optional icon, pill shape.
- Card: border, 8px radius, 24px padding, no unnecessary nesting.
- StatCard: short label, 28-30px value, optional trend or link.
- DataTable: sorting, hover, selection, pagination, skeleton, empty state, row menu, and container scrolling.
- Pagination: count, page size, previous/next, and page controls.
- Tooltip: icon actions and truncated values.
### Overlays
- Modal: title, description, body, footer, trapped focus.
- Drawer: details or mobile filters.
- ConfirmationDialog: subject, consequence, cancel, and danger confirm.
- Toast: success, error, warning, or info.
- Dropdown/Popover: subtle elevation and keyboard navigation.
### States
- EmptyState: icon, title, explanation, and action.
- SkeletonLoader: match final content shape.
- ErrorState: title, reason, retry, and fallback.
## 8. Domain Components
Create AssetCard, AssetStatusBadge, EmployeeCard, AllocationTimeline, RequestTimeline, MaintenanceStatus, WarrantyBadge, and ActivityFeed.
Warranty: green active, amber expiring within 30-60 days, red expired, and neutral “Not available” when unknown.
## 9. Page Patterns
### Page Header
`Breadcrumb → Page title and description → Secondary action → Primary action`
### Dashboard
Use 3-4 role-specific KPI cards plus only useful charts, lists, or activity feeds.
- Administrator: users, departments, assets, allocations, activity.
- IT Manager: assets, availability, assignments, maintenance, approvals, warranty, utilization.
- IT Support: open tickets, repairs, returns, handovers.
- Employee: assigned assets, requests, maintenance, activity.
### List Page
Include search, filters, sort, table, result count, page size, pagination, loading, empty, and no-result states.
### Asset Detail
Show general information, specifications, purchase, warranty, current assignment, maintenance, lifecycle, and audit history.
### Allocation Workflow
Four steps: Select Asset → Select Employee → Assignment Details → Review and Confirm.
Show date, expected return, notes, approval status, and handover acknowledgement. Mark assigned only after handover confirmation.
### Equipment Request
Types: New Equipment, Replacement, and Additional Accessories.
Fields: type, category, item, quantity, reason, priority, and notes. Show timeline and approval status.
### Maintenance
Statuses: Open, Pending, In Progress, Resolved, and Closed.
Show request ID, asset, issue, priority, reporter, technician, comments, timeline, repair notes, and resolution.
## 10. Core Screens
- Authentication: login, forgot password, reset password, show/hide password, remember me, validation.
- Asset inventory: search, category/status/department filters, sort, add asset, pagination.
- Table: Asset ID, Name, Category, Serial, Assigned To, Purchase Date, Warranty, Status, Actions.
- Actions: View, Edit, Delete, Assign, and View History.
- Allocation: list, create, details, approval, handover, and history.
- Requests: list, create, details, and approval.
- Maintenance: dashboard, list, create, details, assignment, and resolution.
- Employees: directory, details, add, edit, and asset history.
- Reports: inventory, allocation, availability, warranty, maintenance, and employee assets.
- Report controls: date, department, category, status, chart, table, CSV, and PDF.
## 11. Interactions
- Every component needs default, hover, focus, active, disabled, loading, error, and success states.
- Debounce network search and display result count and no-results state.
- Preserve filters and sort across navigation and pagination.
- Preserve form values and focus the first invalid field.
- Require confirmation for destructive actions.
- Preserve content during async operations and show progress.
- Update content and show a toast after success.
## 12. Accessibility
- Target WCAG 2.1 AA.
- Normal text: 4.5:1 contrast; large text and controls: 3:1.
- Complete keyboard navigation and visible 2px focus ring.
- Use real buttons for actions and links for navigation.
- Associate labels and validation messages.
- Use logical headings and semantic tables.
- Trap modal focus and provide accessible names.
- Add status text alongside color.
- Use `aria-live` for asynchronous updates.
- Respect `prefers-reduced-motion`.
## 13. Project Structure
```text
src/
├── app/{router,providers,layouts}
├── assets/
├── components/{ui,navigation,forms,tables,domain}
├── features/{auth,dashboard,assets,allocations,requests,maintenance,employees,departments,reports,settings}
├── hooks/
├── services/
├── constants/
├── types/
├── utils/
└── styles/
```
Keep shared primitives in `components/ui`, business components in feature folders, and backend access behind service abstractions.
## 14. Showcase
Create a protected `/design-system` or `/showcase` route for:
Colors, typography, spacing, buttons, forms, badges, cards, tables, overlays, toasts, loading states, empty states, errors, and domain components.
## 15. Quality Checklist
- [ ] Centralized design tokens
- [ ] Role-aware shell and navigation
- [ ] Shared UI primitives
- [ ] Authentication and role dashboards
- [ ] Asset inventory and details
- [ ] Allocation workflow
- [ ] Request and approval workflow
- [ ] Maintenance workflow
- [ ] Employee management
- [ ] Reports and exports
- [ ] Responsive layouts
- [ ] Keyboard and screen-reader support
- [ ] Mock data and service abstractions
- [ ] Loading, empty, error, and confirmation states
