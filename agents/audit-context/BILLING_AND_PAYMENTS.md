# Billing, Payment History & Customer Order History

> **Scope & Evidence**: Derived strictly from static inspection of `../app.js` (minified Vite bundle) and verified against `PROJECT_AUDIT.md` and `API_INVENTORY.md`. No live API calls were made. Backend validation, database models, and server-side accounting formulas are marked **UNKNOWN** where not observable in the frontend.

---

## 1. Billing (`/a/billing` — Provider)

The provider billing screen (`Hde` in `app.js`) combines customer search, wallet top-up, and per-customer monthly attendance/order billing inspection.

### 1.1 Customer Search & Selection
- **API**: `GET /provider/getAllUsers?page={page}&limit={limit}&search={search}` (thunk `hf`, `"provider/users"`).
- **Frontend state & behavior**:
  - `limit` is fixed at `8` per page.
  - Search input (`"Search by name or email..."`) is debounced by `500ms` and resets `page` to `1`.
  - Selecting a customer collapses the user picker list and displays their profile card:
    - `name` (uppercased), `email`
    - `customer.plan?.name` (badge, defaults to `"No Plan"`)
    - `customer.wallet` (formatted as `₹{wallet || 0}`, red text when `wallet < 0`)
    - `customer.phoneNo` (defaults to `"N/A"`)
    - `customer.address` (defaults to `"N/A"`)

### 1.2 Adding Funds to Customer Wallet
- **API**: `POST /payment/addAmount/:customerId` (thunk `Fde`, `"provider/addAmtInWallet"`).
- **Request body**: `{ amount: Number(w) }`.
- **Frontend validations**:
  1. A user must be selected (`"Select a user first!"`).
  2. Amount must be non-empty and numeric (`!w || isNaN(w)` -> `"Enter valid amount"`).
  3. Amount must be strictly positive (`Number(w) <= 0` -> `"Amount must be greater than zero"`).
- **Confirmation**: Opens a confirmation modal (`Ti`): `"Are you sure you want to add ₹{amount} to {user.name}'s wallet?"`.
- **Post-success behavior**: Clears the input and re-fetches `GET /provider/getAllUsers` for the current `page` and `search` to refresh `customer.wallet`.
- **Backend behavior**: **UNKNOWN** (e.g., whether an audit/payment ledger record is created, whether negative wallet balances are reconciled against unpaid orders, or whether `paid` flags on past orders are updated).

### 1.3 Customer Monthly Attendance & Amount-to-Pay Summary in Billing
- When a customer is selected on `/a/billing`, `Hde` renders the shared `g6` calendar/summary component with `title="${firstName}'s Attendance"`.
- **API**: `GET /order/getOrderByUser/:userId` (thunk `DP`, `"orders/ordersByUserId"`), triggered by `onMonthChange(month, year)` with query params `{ month, year }` (Note: the thunk also accepts `startDate` and `endDate` params, though `Hde` only passes `month` and `year`).
- **Redux state**: Stored in `orderSlice.billingUserOrders`.
- **Summary calculations (frontend-only, over `DELIVERED` orders in the selected month)**:
  - `Amount to pay`: `-deliveredOrdersInMonth.reduce((sum, o) => sum + (o.paid ? 0 : o.totalAmt), 0)`
    - Note: `Ac` formats negative numbers as `₹{val * -1}` in red (`text-red-500`), so any unpaid delivered orders (`!o.paid`) display in red as `₹<unpaidSum>`, while `0` displays in `text-gray-800` as `₹0`.
  - `Total plates consumed`: count of all `DELIVERED` orders in the month (including add-ons).
  - `Breakfasts`, `Lunches`, `Dinners`: counts of non-add-on (`!o.isAddOn`) `DELIVERED` orders by `type`.
  - `AddOns`: count of `DELIVERED` orders where `o.isAddOn === true` (shown only if `> 0`; add-ons are excluded from calendar day dots with a note: *"Add On orders are not displayed on the calendar grid but are included in the summary count."*).

---

## 2. Wallet, Charges & Payment Status

### 2.1 Where Wallet & Payment Aggregates Appear
1. **Customer Dashboard (`/u`, component `dse`)**:
   - Displays **Active Plan** (`user.customer?.plan?.name || "No Plan"`) and **Wallet** (`user.customer?.wallet || 0`, red background/text if `< 0`, green otherwise).
2. **Provider Dashboard (`/a`, component `jQe`)**:
   - **Payments Pending** stat card (`Y1`): populated by `GET /provider/getPendingPayment` (thunk `w6`, stored in `providerSlice.pendingPayment`). Displayed in red if `< 0`, gray if `>= 0`. Exact backend aggregation formula is **UNKNOWN**.
   - **Monthly Sales** chart (`dDe` component): populated by `GET /provider/analytics` (thunk `b6`), reading `analyticsData.stats.salesThisMonth`, `analyticsData.stats.salesGrowth`, and `analyticsData.salesData`.
3. **Provider Users Table (`/a/users`)**:
   - Displays `₹{customer.wallet?.toFixed(2) || "0.00"}`.
   - Includes a **Paid Status** filter (`All` / `Paid` (`wallet >= 0`) / `Not Paid` (`wallet < 0`)). This is purely a frontend filter convention; backend payment-status rules are **UNKNOWN**.

### 2.2 Wallet Deductions & Real-Time Updates Observed in Frontend
1. **Bulk Mark Orders Delivered (`/a/orders`)**:
   - Calls `PUT /order/markOrdersDelivered` with `{ orderIds }`.
   - On success, dispatches optimistic Redux action `provider/users/updateWallet` (`Lde`) with `{ customerIds }`, subtracting `plan?.dinnerPrice || a.customer.plan?.dinnerPrice || 60` from each matching customer's `wallet` in `providerSlice.users`.
   - **Important**: This is a hardcoded/fallback frontend optimistic update (`dinnerPrice` or `60`). Actual server-side deduction logic (e.g., breakfast/lunch/dinner/add-on pricing) is **UNKNOWN**.
2. **Meal Wastage Charge**:
   - Calls `POST /provider/mealWastageCharge` (thunk `F2`) with `{ entries: customerId }`.
   - Response payload is expected to contain `{ customerId, totalAmt }`, and Redux subtracts `totalAmt` from `customer.wallet`. Backend formula and why the field is named `entries` are **UNKNOWN**.
3. **Socket.IO Real-Time Wallet Sync (Customer)**:
   - Customer layout listens for `"updateWalletNotification"` (`{ notification, wallet }`).
   - When `wallet !== undefined`, dispatches `auth/updateUserWallet(wallet)` (`EJ`), updating `authSlice.user.customer.wallet` in place.

---

## 3. Payment History (Gap Analysis)

- **No payment/transaction history endpoint or UI exists in the inspected frontend bundle.**
- Searches across `app.js` for `paymentHistory`, `transactions`, and `/payment` confirm that `/payment/addAmount/:customerId` (`POST`) is the **only** `/payment*` endpoint referenced.
- There is no screen for either the customer or the provider to view:
  - Wallet top-up receipts / timestamps / payment methods (cash vs. UPI/online)
  - Per-meal debit ledger entries or wastage charge history
  - Settlement/invoice records
- Whether the backend persists a `Payment` or `WalletTransaction` table is **UNKNOWN** and must be confirmed during owner handover or designed fresh for the independent rebuild.

---

## 4. Customer Order History (`/u/orders` & `/u/attendance`)

### 4.1 Order History Table (`/u/orders` — component `bse`)
- **APIs**:
  - `GET /order/myOrders?month={month}&year={year}` (thunk `Hd`, `"orders/fetchUserOrders"`). Cached per `{ month, year }` in `orderSlice.lastFetchedUserMonth` so switching away and back doesn't re-fetch the same month.
  - `GET /fetch/fetchMenu` (thunk `Io`) — fetched if `menuSlice.menu` is not loaded, so the edit modal (`A2`) has menu options available.
  - `PATCH /order/updateOrder/:orderId` (thunk `l2`) with `{ items, orderedFor, message }`, followed by re-fetching `Hd({ month, year })`.
  - `PUT /order/cancelOrder/:orderId` (thunk `o2`), followed by re-fetching `Hd({ month, year })`.
- **Frontend Filtering & Sorting**:
  - **Month navigator**: Previous / Next month buttons update `{ month, year }` and trigger `Hd`.
  - **Search by Date**: Text input + hidden `<input type="date">` picker; matches against `en-GB` formatted `order.date` (e.g., `"25 Dec 2025"`).
  - **Sort**: `Date (Newest first)` (`dateDesc`, default) or `Date (Oldest first)` (`dateAsc`).
  - **Status filter**: `All`, `DELIVERED`, `SEEN`, `PLACED`, `CANCELLED`.
  - **Meal Type filter**: `All`, `BREAKFAST`, `LUNCH`, `DINNER`, `ADDON` (`order.isAddOn === true`).
- **Table Columns & Row Actions**:
  - **Actions**: Edit and Cancel buttons. Both are enabled **only** when `order.status === "PLACED"` AND `orderDateYYYYMMDD >= todayYYYYMMDD` (UTC ISO date string comparison: `new Date(order.date).toISOString().split("T")[0] >= new Date().toISOString().split("T")[0]`).
  - **Date**: `en-GB` (`DD MMM YYYY`).
  - **Status**: Badge (`DELIVERED` green, `PLACED` blue, `CANCELLED` red, `APPROVED` yellow, `SEEN`/default gray).
  - **Type**: `BREAKFAST` | `LUNCH` | `DINNER`.
  - **AddOn**: `YES` (green) / `NO` (red).
  - **Payment**: `order.paid ? "PAID" : "PENDING"` (`PAID` green / `PENDING` red).
  - **View**: Opens Order Details modal (`gse`).

### 4.2 Order Details Modal (`gse`)
- Displays read-only fields from the `order` object:
  - `date` (`DD MMM YYYY`)
  - `totalAmt` (`₹{order.totalAmt}`)
  - `status`
  - `type`
  - `paid` (`"PAID"` / `"PENDING"`)
  - If `order.isAddOn`: `isAddOn` (`"YES"`) and `orderedFor` (defaults to `"N/A"`)
  - `items`: array of item strings rendered as a list
  - `message`: `"Note to Provider"` (rendered only if truthy)

### 4.3 Customer Attendance Calendar (`/u/attendance` — component `Nde`)
- Reuses `g6` with `orders={orderSlice.userOrders}` and `onMonthChange={(m, y) => dispatch(Hd({ month: m, year: y }))}`.
- Shares the exact same `DELIVERED`-only filtering, `Amount to pay` unpaid sum, meal-type breakdown, and FullCalendar dot rendering described in Section 1.3.

---

## 5. Observed Order & User Data Fields (Billing & History)

| Entity | Fields Observed in Frontend | Notes |
| :--- | :--- | :--- |
| **User** | `id`, `name`, `email`, `customer` | `customer` nested object holds billing fields |
| **Customer** | `id`, `wallet`, `planId`, `plan`, `phoneNo`, `address` | `wallet` can be negative; `plan` has `name`, `dinnerPrice` |
| **Order** | `id`, `date`, `status`, `type`, `isAddOn`, `orderedFor`, `items`, `message`, `paid`, `totalAmt` | `status` values seen: `PLACED`, `SEEN`, `APPROVED`, `DELIVERED`, `CANCELLED` |
| **Analytics** | `ordersData`, `salesData`, `stats` (`ordersThisWeek`, `avgOrdersPerDay`, `salesThisMonth`, `ordersGrowth`, `salesGrowth`) | Used on `/a` dashboard |

