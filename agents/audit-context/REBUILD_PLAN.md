# Independent Rebuild Plan — Minipahadganj

> **Goal**: Rebuild the full Minipahadganj web application cleanly under accounts and codebases 100% owned by you, preserving all existing customer & provider features while fixing known gaps (payment history, IST timezone handling, atomic wallet ledger).

---

## Phase 1: Confirm Business Rules & Export Live Data
1. Answer the 6 items in [OPEN_QUESTIONS.md](file:///home/yash/minipahadganj-audit/agent-context/OPEN_QUESTIONS.md).
2. Using your authorized provider login on the existing portal, record/export:
   - All **Plans** (`/a/plans`)
   - All **Customers** (`/a/users` — name, email, phone, address, plan, current `wallet` balance)
   - Recent **Orders** (`/a/billing` or `/a/orders`) if historical continuity is needed.
3. Set up new owner-controlled accounts: GitHub repo, PostgreSQL DB, backend host (Render/Railway/VPS), frontend host (Netlify/Vercel), and (optionally) a new Firebase project for web push.

---

## Phase 2: Backend & Database (Core API)
1. Implement PostgreSQL schema from [DATA_MODEL_PROPOSAL.md](file:///home/yash/minipahadganj-audit/agent-context/DATA_MODEL_PROPOSAL.md) (including `wallet_transactions`).
2. Implement **Auth & RBAC**: `POST /auth/login`, `POST /auth/refresh`, `GET /auth/logout`, `GET /fetch/fetchUser`, `POST /profile/editPass`, `PUT /profile/editInfo` with server-side `CUSTOMER` / `PROVIDER` role middleware.
3. Implement **Menu & Plans**: `/plans` CRUD, `/fetch/fetchMenu`, `/provider/menuUpload`, `/provider/updateMenu/:id`, `/provider/deleteMenu/:id`.
4. Implement **Orders & QR**: `/order/placeOrder`, `/order/myOrders`, `/order/ordersForToday`, `/order/getOrdersByDate`, `/order/getOrderByUser/:userId`, `/order/updateOrder/:id`, `/order/cancelOrder/:id`, bulk seen/delivered/cancel, and `generateQRToken` / `scanAndDelivered`.
5. Implement **Billing, Wallet & Wastage**: Atomic DB transactions for `addAmount`, meal delivery debits, `mealWastageCharge`, `getUsersWithoutOrders`, `getPendingPayment`, and `analytics` + a new `GET /payment/history` endpoint.
6. Implement **Real-Time & Notifications**: Authenticated Socket.IO rooms + `notifications` CRUD, `meal-skip`, `announceMsg`, and `feedback`.

---

## Phase 3: Frontend Rebuild (Modern React + Vite + TypeScript)
1. Scaffold React + Vite + Tailwind CSS + React Router matching all routes in [ROUTES_AND_COMPONENTS.md](file:///home/yash/minipahadganj-audit/agent-context/ROUTES_AND_COMPONENTS.md).
2. Build **Public** (`/`, `/login`), **Customer** (`/u`, `/u/menu`, `/u/orders`, `/u/attendance`, `/u/contact`, `/u/profile`), and **Provider** (`/a`, `/a/orders`, `/a/missing-orders`, `/a/plans`, `/a/users`, `/a/billing`, `/a/profile`) views.
3. Add the **Payment / Wallet Transaction History** view (for both customer and provider) backed by `wallet_transactions`.
4. Use `Asia/Kolkata` timezone consistently for "today" checks, menu dates, and calendar rendering.

---

## Phase 4: Verification, Data Seeding & Cutover
1. Seed `plans`, `customers`, and opening `wallet` balances (`ADJUSTMENT` entries in `wallet_transactions`) from your exported data.
2. Run end-to-end tests on auth, ordering, bulk delivery, QR scan, wastage charges, and wallet top-up.
3. Issue password-reset / temporary credentials to customers, point DNS/domain to the new frontend, and retire the old deployment.

