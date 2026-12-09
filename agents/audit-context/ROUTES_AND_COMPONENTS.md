# Routes & Components Map — Minipahadganj

> **Source**: Static inspection of `../app.js` (React Router `createBrowserRouter` + Redux Toolkit). Component names below reflect the minified identifiers in `app.js` alongside their human-readable role.

---

## 1. Application Shell & State Store
- **Store (`qQe`)** combines 6 Redux Toolkit slices:
  - `authSlice` (`OJ`) — `user`, `token`, `loading`, `error`
  - `orderSlice` (`Yie`) — `userOrders`, `providerOrders`, `billingUserOrders`, `allOrders`, `latestOrder`, `lastFetchedUserMonth`, `lastFetchedProviderDate`
  - `notificationSlice` (`Mre`) — `notifications`, `loading`, `error`
  - `menuSlice` (`sse`) — `menu`, `loading`, `error`
  - `providerSlice` (`jde`) — `users`, `totalUsers`, `plans`, `pendingPayment`, `analytics`, `missingOrders`
  - `profileSlice` (`Ide`) — `profileDetails`, `loading`, `error`
- **Global Toast**: `react-toastify` (`Fee`, `top-right`, `autoClose: 3000`).

---

## 2. Public Routes (`/` layout: `yY`)

| Path | Component | Purpose & Features |
| :--- | :--- | :--- |
| `/` | `pte` | Public landing page: sticky navbar (`kee` with `Home`, `#menu`, `#plans`, `#contact`, `Login`), Hero (`Pee`), Menu showcase (`u3`), Plans showcase (`dte`), Contact (`hte`), Footer (`gte`). Auto-redirects to `/u` or `/a` if `token` is present and `/fetch/fetchUser` succeeds. |
| `/login` | `Lee` + `Mee` | Email/password login form (`POST /auth/login`), password visibility toggle, `"Remember me"` (`localStorage.rememberedEmail`), `?verified=true` toast notice. Auto-redirects by `user.role` (`PROVIDER` -> `/a`, `CUSTOMER` -> `/u`). Note: `auth/register` thunk (`$w`) exists in `authSlice`, though customer registration in the live UI is provider-driven (`/a/users`). |
| `*` | `zQe` | 404 Not Found page with illustration (`/assets/404_chef_v2-QPwLd-NE.png`) and navigation back. |

---

## 3. Customer Routes (`/u` — Guard: `HQe`, Layout: `ose`)

**Route Guard (`HQe`)**:
- Checks `localStorage.getItem("token")`; redirects to `/login` if missing.
- Calls `GET /fetch/fetchUser` (`Ui`) if `authSlice.user` is null; redirects to `/a` if `role !== "CUSTOMER"`.
- Initializes Socket.IO connection (`sy({ userId: r.id })`).

**Layout (`ose`)**:
- Sidebar links: Dashboard (`/u`), Menu (`/u/menu`), Order History (`/u/orders`), Attendance (`/u/attendance`), Contact Us (`/u/contact`), Profile Settings (`/u/profile`).
- Top bar: Notification bell (`Hte` modal), **Scan QR** button (`ise` modal), Logout (`_i`).
- Background handlers: `bP` (FCM push token registration + foreground toast) and Socket.IO listeners for real-time order, menu, wallet, plan, and announcement updates.

| Path | Component | Purpose & Data Used |
| :--- | :--- | :--- |
| `/u` | `dse` | **Customer Dashboard**: Today's Menu card (`cse`), Latest Order card (`use` with Edit/Cancel), Quick Stats (`customer.plan.name`, `customer.wallet`), Quick Actions (`/u/orders`, `/u/attendance`). Triggers feedback prompt (`Ase`) if `/feedback/status` returns `hasProvidedFeedback: false`. Includes modals: Order (`A2`), Skip Meal (`lse`), Feedback (`Ase`), Add-on Confirmation (`Ti` — ₹60/plate). |
| `/u/menu` | `hse` | **Today's Menu**: Displays current menu (`fse`), Order Now / Extra Order (Add-on) buttons, static Weekly Menu Overview card (14 meals: 7 Lunches, 7 Dinners, Chef Specials), and landing menu preview (`u3`). |
| `/u/orders` | `bse` + `gse` | **Order History**: Month-by-month table (`GET /order/myOrders?month=&year=`), filters (date search/picker, status, meal type/AddOn, sort), inline Edit/Cancel for today/future `PLACED` orders, and `gse` Order Details modal. |
| `/u/attendance` | `Nde` + `g6` | **Attendance Calendar**: FullCalendar month grid showing `DELIVERED` non-add-on meals (black dot = Breakfast, orange = Lunch, blue = Dinner) + monthly summary (`Amount to pay`, `Total plates consumed`, meal-type counts, `AddOns`). |
| `/u/contact` | `VQe` | **Contact Us**: Provider/support contact details and developer support email (`theminiteam7@gmail.com`). |
| `/u/profile` | `gI` | **Profile Settings** (shared with provider): Avatar, name, role, email, `phoneNo`, `address`. Accordions for **Update Info** (`PUT /profile/editInfo`, customer-only) and **Update Password** (`POST /profile/editPass`). |

---

## 4. Provider Routes (`/a` — Guard: `PQe`, Layout: `Pde`)

**Route Guard (`PQe`)**:
- Checks `localStorage.getItem("token")`; redirects to `/login` if missing.
- Calls `GET /fetch/fetchUser` (`Ui`) if `authSlice.user` is null; redirects to `/u` if `role !== "PROVIDER"`.
- Initializes Socket.IO connection (`sy({ userId: r.id })`).

**Layout (`Pde`)**:
- Sidebar links: Dashboard (`/a`), Today's Orders (`/a/orders`), Missing Orders (`/a/missing-orders`), Plans (`/a/plans`), Users (`/a/users`), Billing (`/a/billing`), Profile Settings (`/a/profile`).
- Top bar: Notification bell (`Hte`), QR Scanner (`ise` — also mounted in `Pde`), Logout (`_i`).
- Socket.IO listeners: `newOrder`, `cancelOrder`, `updateOrderNotification`, `newUserRegistered`, `newMenu`, `updateMenu`, `deleteMenu`, `newNotification`.

| Path | Component | Purpose & Data Used |
| :--- | :--- | :--- |
| `/a` | `jQe` | **Provider Dashboard**: Announcement button (`RQe`), Generate QR Code button (`MQe`), 3 KPI cards (`Total Orders Today`, `Customer Attendance` = non-cancelled count, `Payments Pending` via `/provider/getPendingPayment`), Analytics charts (`dDe` via `/provider/analytics`: 7-day orders area chart + monthly sales bar chart), and Today's Menu manager (`She` + `Ehe` modal). |
| `/a/orders` | `Che` | **Order Management**: Date picker (`GET /order/ordersForToday` or `POST /order/getOrdersByDate`), filters (customer name, status, meal type/AddOn), live item-count aggregation across filtered/selected orders, bulk action mode (`MarkSeen`, `MarkDelivered`, `MarkCancelled`, `SelectOrders`), per-row order detail modal with `viewedOrders` persisted in `localStorage`. |
| `/a/missing-orders` | `kQe` | **Missing Orders**: Date picker (`GET /provider/getUsersWithoutOrders?date=`), filter by meal type & user name, multi-select checkboxes (`customerId|type`) to bulk-apply `POST /provider/mealWastageCharge`. |
| `/a/plans` | `LQe` | **Manage Plans**: CRUD for meal plans (`GET/POST/PATCH/DELETE /plans`) with `name`, `monthlyPrice`, `breakfastPrice`, `lunchPrice`, `dinnerPrice`, `isDefault`. |
| `/a/users` | `zde` | **Manage Users**: Paginated user table (`GET /provider/getAllUsers?page=1&limit=8&search=`), plan filter, paid-status filter (`wallet >= 0` vs `< 0`), Register User modal (`POST /provider/registerUser`), Assign Plan modal (`PATCH /provider/assignPlan/:customerId`), Reset Password (`POST /provider/resetUserPassword/:id`), Delete User (`DELETE /provider/deleteUser/:id`), and Meal Wastage Charge trigger. |
| `/a/billing` | `Hde` | **Billing & User Management**: Searchable/paginated customer selector, selected customer wallet/plan/contact card, Add To Wallet form (`POST /payment/addAmount/:customerId`), and embedded `g6` Attendance Calendar (`GET /order/getOrderByUser/:userId`). |
| `/a/profile` | `gI` | **Profile Settings**: Same component as `/u/profile`; hides `Update Info` accordion when `role !== "CUSTOMER"`, showing only `Update Password`. |

