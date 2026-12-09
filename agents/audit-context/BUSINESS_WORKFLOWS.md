# Business Workflows — Minipahadganj

> **Source**: Reconstructed from `../app.js` thunks, component state, Socket.IO listeners, and form handlers. Backend rules that cannot be observed in the bundle are marked **UNKNOWN**.

---

## 1. Authentication & Session Lifecycle
1. **Login (`POST /auth/login`)**: Submits `{ email, password }`. Stores `response.data.accessToken` in `localStorage.token`, sets `authSlice.user`, and routes `PROVIDER` -> `/a`, `CUSTOMER` -> `/u`.
2. **Token Attachment**: Axios request interceptor reads `localStorage.token` and injects `Authorization: Bearer <token>`. Axios is configured with `withCredentials: true` (for HTTP-only refresh cookie).
3. **Automatic Refresh**: Axios response interceptor catches HTTP `403` (once per request via `_retry`), calls `POST /auth/refresh` with `{ withCredentials: true }`, stores the new `accessToken` in `localStorage.token`, and retries the original request. If refresh fails, clears `localStorage.token` and redirects to `/login`.
4. **Logout (`GET /auth/logout`)**: If `localStorage.fcmToken` exists, calls `DELETE /notifications/delete-token` with `{ fcmToken }` first, disconnects Socket.IO, calls `GET /auth/logout`, clears `localStorage.token`, and resets all Redux slices.

---

## 2. Menu Management Workflow (Provider -> Customer)
1. **Fetch (`GET /fetch/fetchMenu`)**: Reads `response.data[0]` into `menuSlice.menu` (only one active menu object is held in Redux state).
2. **Create / Update (`POST /provider/menuUpload` / `PATCH /provider/updateMenu/:menuId`)**:
   - Payload: `{ type: "BREAKFAST" | "LUNCH" | "DINNER", options: string[], special: boolean }`.
   - Frontend validation: `SPECIAL` requires `>= 1` option; `REGULAR` requires `>= 2` options.
3. **Real-Time Sync**: Socket.IO events (`newMenu` / `newMenuNotification`, `updateMenu` / `updateMenuNotification`, `deleteMenu` / `deleteMenuNotification`) update `menuSlice.menu` live for connected customers and providers.

---

## 3. Order Placement, Editing & Cancellation (Customer)
1. **Standard Order (`POST /order/placeOrder`)**:
   - Modal (`A2`) lets customer pick quantities (`+` / `-`) of menu `options`.
   - Max custom items = `menu.options.length` if `menu.special`, else `2`. Minimum = `1`.
   - For `REGULAR` `LUNCH` or `DINNER`, customer also picks `"Roti only"` (default) or `"Roti and Rice"`, appended to `items`.
   - Quantities are encoded by repeating strings in `items` (e.g., `["Paneer", "Paneer", "Roti only"]`).
   - Optional `message` (trimmed; empty -> `null`). `isAddOn: false`, `orderedFor: null`.
2. **Add-On / Extra Order**:
   - Triggered via confirmation dialog (`Ti`) warning: *"It will cost ₹60 per plate."*
   - Sets `isAddOn: true` and requires a non-empty `orderedFor` string.
3. **Edit (`PATCH /order/updateOrder/:orderId`) & Cancel (`PUT /order/cancelOrder/:orderId`)**:
   - Allowed in `/u/orders` only when `order.status === "PLACED"` and `order.date >= today` (UTC ISO date).
   - Update payload: `{ items, orderedFor, message }`.

---

## 4. Provider Order Fulfillment & Bulk Actions (`/a/orders`)
1. **Loading Orders**:
   - Today's orders: `GET /order/ordersForToday?date=<ISOString>`.
   - Any historical date: `POST /order/getOrdersByDate` with `{ date: "YYYY-MM-DD" }`.
2. **Item Aggregation**: Computes total count of every item string across either the currently checked orders or all filtered orders (for kitchen prep).
3. **Bulk Status Transitions**:
   - **Mark Seen** (`PUT /order/markOrdersSeen`, `{ orderIds }`): selectable for `PLACED` orders -> status becomes `SEEN`.
   - **Mark Delivered** (`PUT /order/markOrdersDelivered`, `{ orderIds }`): selectable for `PLACED` or `SEEN` orders -> status becomes `DELIVERED`, and dispatches optimistic `updateWallet` in `providerSlice` subtracting `plan?.dinnerPrice || 60`.
   - **Mark Cancelled** (`POST /order/cancelOrdersByProvider`, `{ orderIds }`): selectable for `PLACED` or `SEEN` orders -> status becomes `CANCELLED`.
4. **Single-Order Endpoints** (present in `orderSlice` thunks): `PUT /order/seenOrder/:orderId`, `PUT /order/orderDelivered/:orderId`, `DELETE /order/deleteOrder/:orderId`.

---

## 5. QR Code Instant Order & Delivery
1. **Provider Generates QR (`MQe`)**: Calls `GET /provider/generateQRToken` and renders a QR code for customers to scan. Token format & TTL are **UNKNOWN**.
2. **Customer Scans QR (`ise`)**: Uses camera scanner (`qr-scanner` / `$f`), reads `qrToken`, and calls `PUT /order/scanAndDelivered` with `{ qrToken }`. Backend is expected to auto-select items from current menu, place the order, and mark it delivered.

---

## 6. Missing Orders & Meal Wastage Charge (`/a/missing-orders` & `/a/users`)
1. **Fetch (`GET /provider/getUsersWithoutOrders?date=YYYY-MM-DD`)**: Returns list of `{ customerId, type, user: { name, ... } }` representing customers expected to order who did not.
2. **Apply Wastage Charge (`POST /provider/mealWastageCharge`)**:
   - From `/a/missing-orders` (`kQe`): sends `{ entries: [{ customerId, type, date }, ...] }`.
   - From `/a/users` (`zde`): sends `{ entries: customerId }`.
   - Frontend expects response `{ customerId, totalAmt }` and subtracts `totalAmt` from `customer.wallet` in Redux. Exact backend calculation is **UNKNOWN**.

---

## 7. Plans, Customer Onboarding & Profile
- **Plans (`/a/plans`)**: `GET /plans`, `POST /plans`, `PATCH /plans/:id`, `DELETE /plans/:id` with `{ name, monthlyPrice, breakfastPrice, lunchPrice, dinnerPrice, isDefault }`.
- **Register Customer (`/a/users`)**: `POST /provider/registerUser` with `{ name, email, password, planId }`.
- **Assign Plan (`/a/users`)**: `PATCH /provider/assignPlan/:customerId` with `{ planId }`.
- **Reset Password (`/a/users`)**: `POST /provider/resetUserPassword/:userId`.
- **Self-Service Profile (`/u/profile`, `/a/profile`)**: `PUT /profile/editInfo` (`{ phoneNo, address }`, customer only) and `POST /profile/editPass` (`{ oldPass, newPass, confPass }`).

---

## 8. Notifications, Meal Skip, Announcements & Feedback
- **In-App Notifications**: `GET /notifications/getAll`, `DELETE /notifications/delete/:id`, `DELETE /notifications/clearAll`.
- **FCM Web Push**: `bP` obtains browser FCM token, stores in `localStorage.fcmToken`, syncs via `POST /notifications/save-token` (`{ fcmToken }`), and shows foreground toasts.
- **Meal Skip (Customer)**: `POST /notifications/meal-skip` with `{ message }`.
- **Announcements (Provider)**: `POST /provider/announceMsg` with `{ message }`.
- **Feedback (Customer)**: `GET /feedback/status` -> `{ hasProvidedFeedback }`; if false, prompts modal `Ase` which submits `POST /feedback` with `{ rating, customMessages, suggestion }`.

