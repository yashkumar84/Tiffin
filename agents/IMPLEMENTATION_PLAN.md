# Implementation Plan — TiffinSaaS (Multi-Tenant)

> **Goal**: Build a multi-tenant tiffin & meal-management SaaS with a warm, bespoke, non-AI-generic UI, strict `tenant_id` isolation, `<= 200`-line React components, minimal `useEffect` (custom hooks + TanStack Query), and Zod validation on every form and API route.

---

## Recommended UI Stack Additions (`client/`)
- **Primitives & Accessibility**: Radix UI / `shadcn/ui` (`Dialog`, `Sheet`, `Select`, `Popover`, `Tabs`, `Tooltip`) — crisp keyboard navigation, zero bloated styling.
- **Tables**: `@tanstack/react-table` — fast, clean provider tables (`/a/orders`, `/a/users`, `/a/billing`) with sorting, filtering, and bulk selection.
- **Notifications**: `sonner` — clean, non-intrusive toast notifications.
- **Charts & Calendar**: `recharts` (7-day orders & monthly sales) + custom lightweight monthly attendance grid (faster, cleaner, and easier to style than heavy FullCalendar defaults).
- **QR**: `qrcode` (provider generation) + `qr-scanner` (customer camera scan).

---

## Phased Build Order

### Phase 0: Foundation, Design System & Multi-Tenant Onboarding *(Start Here)*
1. **UI Kit (`client/src/components/ui/`)**: Build small (`< 120` lines each) reusable primitives: `Button`, `Input`, `Badge`, `Modal` (Radix Dialog), `Drawer` (Radix Sheet), `DataTable`, `StatCard`, `EmptyState`.
2. **App Shells & Navigation**:
   - `(customer)/u/layout.tsx`: Mobile-first bottom nav + desktop rail, dynamic `tenant.name`, notification bell, Scan QR trigger, logout.
   - `(provider)/a/layout.tsx`: Clean operations sidebar (`/a`, `/a/orders`, `/a/missing-orders`, `/a/plans`, `/a/users`, `/a/billing`, `/a/profile`), announcement trigger.
3. **Auth & Kitchen Onboarding**:
   - `/register-kitchen` (`POST /auth/register-tenant`) — onboard a new kitchen + owner account.
   - `/login` (`POST /auth/login`) + automatic silent token refresh (`POST /auth/refresh`) + role/tenant route guards.
   - Profile Settings (`/u/profile` & `/a/profile`): `PUT /profile/editInfo`, `POST /profile/editPass`.

### Phase 1: Plans & Customer Management (Provider Setup)
1. **API**: `/plans` CRUD (`GET`, `POST`, `PATCH`, `DELETE`) and `/provider/users` (`GET` paginated/search, `POST /provider/registerUser`, `PATCH /provider/assignPlan/:customerId`, `POST /provider/resetUserPassword/:id`, `DELETE /provider/deleteUser/:id`) — all `tenant_id`-scoped with Zod validation & cross-tenant isolation tests.
2. **Client**:
   - `/a/plans` (`usePlans` hook + Plan modal form with React Hook Form + Zod).
   - `/a/users` (`useUsers` hook + `@tanstack/react-table` + Register User & Assign Plan modals).

### Phase 2: Daily Menu & Real-Time Updates
1. **API**: `/menus/today` (`GET`), `/provider/menus` (`POST`, `PATCH`, `DELETE`) scoped by `tenant_id` and `tenant.timezone` (`Asia/Kolkata`).
2. **Client**:
   - Provider Menu card + Menu Editor modal (`REGULAR` >= 2 items, `SPECIAL` >= 1 item).
   - Customer `/u/menu` & `/u` Today's Menu card (`useTodayMenu` hook).

### Phase 3: Ordering & Kitchen Fulfillment
1. **API**: `/orders` (`POST /order/placeOrder`, `GET /order/myOrders`, `PATCH /order/updateOrder/:id`, `PUT /order/cancelOrder/:id`, `GET /order/ordersForToday`, `POST /order/getOrdersByDate`, bulk `markOrdersSeen` / `markOrdersDelivered` / `cancelOrdersByProvider`) with server-side price calculation and IST cutoff checks.
2. **Client**:
   - Customer Order Modal (`useOrderForm` hook: item stepper, Roti-only vs Roti-and-Rice, Add-on `orderedFor`, note) + `/u/orders` history table + Order Detail drawer.
   - Provider `/a/orders` (`useProviderOrders` hook + live kitchen item-prep summary bar + bulk status actions).

### Phase 4: QR Instant Check-In & Missing Orders / Wastage
1. **API**: `GET /provider/generateQRToken` (short-lived token), `PUT /order/scanAndDelivered`, `GET /provider/getUsersWithoutOrders`, `POST /provider/mealWastageCharge` (atomic wallet debit + `wallet_transactions` row).
2. **Client**: QR Generator modal, Customer QR Scanner modal (one of the few justified `useEffect`s for camera lifecycle), and `/a/missing-orders` bulk wastage view.

### Phase 5: Billing, Wallet Ledger & Attendance
1. **API**: `POST /payment/addAmount/:customerId` (atomic `customers.wallet` update + `wallet_transactions` `TOP_UP` entry), `GET /payment/history` (new! per-customer & provider ledger), `GET /order/getOrderByUser/:userId`, `GET /provider/getPendingPayment`, `GET /provider/analytics`.
2. **Client**:
   - `/a/billing` (customer search + wallet top-up + transaction history + monthly attendance).
   - `/u/attendance` (clean monthly calendar grid + `Amount to pay` + meal breakdown) and `/u` wallet/ledger card.
   - `/a` Provider Dashboard (KPIs + Recharts 7-day orders & monthly sales).

### Phase 6: Notifications, Meal Skip, Announcements & Feedback
1. **API & Client**: `notifications` CRUD, `POST /notifications/meal-skip`, `POST /provider/announceMsg`, `GET /feedback/status` + `POST /feedback`, and Socket.IO real-time room sync (per `tenantId` & `userId`).
2. **Verification**: Full `bun test` (including cross-tenant isolation), `vitest`, `tsc --noEmit`, `biome`, `eslint`, and `docker compose up --build` smoke test.

