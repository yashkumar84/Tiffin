# Minipahadganj Website — Reverse Engineering Audit

## Objective
Recover and document the frontend architecture, workflows, API contracts,
and business logic visible in the publicly served frontend bundle.

The purpose is to understand the existing application and support an
independent rebuild under accounts controlled by the website owner.

## Important infrastructure findings
- Frontend hosting: Netlify
- Frontend URL: https://minipahadganj.netlify.app
- Backend URL: https://mop-management-system.onrender.com
- Firebase project ID: minipahadganj
- Frontend appears to use React, React Router, Redux Toolkit and Axios.
- The frontend bundle appears Vite-built.
- Main JavaScript and CSS files were downloaded into the audit directory.
- No sourceMappingURL was found in the inspected JavaScript bundle.

## Authentication
- Login: POST /auth/login
- Login request body: { email, password }
- Access token is stored in localStorage under "token".
- API requests use Authorization: Bearer <token>.
- Axios is configured with withCredentials: true.
- Refresh request: POST /auth/refresh
- Refresh is attempted by the response interceptor on HTTP 403.
- Logout: GET /auth/logout
- User fetch: GET /fetch/fetchUser
- Explicit roles found: CUSTOMER and PROVIDER.
- No separate ADMIN role has been confirmed.

## Frontend routes

Public:
- /
- /login

Customer:
- /u
- /u/menu
- /u/orders
- /u/attendance
- /u/contact
- /u/profile

Provider:
- /a
- /a/orders
- /a/users
- /a/plans
- /a/missing-orders
- /a/profile
- /a/billing

Customer and provider routes have role-based frontend guards.

## Menu management
Menu API:
- GET /fetch/fetchMenu
- POST /provider/menuUpload
- PATCH /provider/updateMenu/:menuId
- DELETE /provider/deleteMenu/:menuId

Create/update payload:
{
  "type": "BREAKFAST | LUNCH | DINNER",
  "options": ["item1", "item2"],
  "special": false
}

Frontend menu editor:
- Menu types: BREAKFAST, LUNCH, DINNER.
- Food type: REGULAR or SPECIAL.
- Options are strings.
- SPECIAL requires at least one option in the frontend.
- REGULAR requires at least two options in the frontend.
- These are frontend validations; backend enforcement is unknown.
- Menu Redux state stores one menu object.
- Fetch result is read from response.data[0], if present.

## Order placement and editing
Endpoint:
POST /order/placeOrder

Payload:
{
  "items": [],
  "type": "BREAKFAST | LUNCH | DINNER",
  "isAddOn": false,
  "orderedFor": null,
  "message": null
}

Frontend behavior:
- Default standard selection is "Roti only".
- Alternative standard selection is "Roti and Rice".
- For SPECIAL menus or BREAKFAST, only selected menu options are submitted.
- For other regular menus, selected options plus the standard selection are submitted.
- Add-on orders require an Ordered For name.
- Normal orders send orderedFor: null.
- Message is trimmed; empty message becomes null.
- At least one custom option is required.
- Maximum custom selection count is menu.options.length for SPECIAL menus,
  otherwise 2.
- Quantities are represented by repeating strings in the items array.
- Existing orders can be edited; the modal restores items, orderedFor and message.

Example:
{
  "items": ["Paneer", "Paneer", "Dal"],
  "type": "LUNCH",
  "isAddOn": false,
  "orderedFor": null,
  "message": null
}

Other order behavior:
- GET /order/myOrders
- GET /order/ordersForToday
- GET /order/getAllOrders
- GET /order/latestOrder
- GET /order/getOrderByUser/:userId
- POST /order/getOrdersByDate
- PATCH /order/updateOrder/:orderId
- PUT /order/cancelOrder/:orderId
- POST /order/cancelOrdersByProvider
- PUT /order/seenOrder/:orderId
- PUT /order/orderDelivered/:orderId
- PUT /order/markOrdersSeen
- PUT /order/markOrdersDelivered
- PUT /order/scanAndDelivered
- DELETE /order/deleteOrder/:orderId

## Plans and pricing
Plan fields:
- name
- monthlyPrice
- breakfastPrice
- lunchPrice
- dinnerPrice
- isDefault

Create:
POST /plans

Update:
PATCH /plans/:id

Delete:
DELETE /plans/:id

Frontend parses price values using parseFloat.
Plan creation/editing requires name and all four prices in the frontend.

Assign plan:
PATCH /provider/assignPlan/:customerId
Body: { "planId": "..." }

## Customer management
Register customer:
POST /provider/registerUser

Payload:
{
  "name": "...",
  "email": "...",
  "password": "...",
  "planId": "..."
}

User listing:
GET /provider/getAllUsers?page=1&limit=8&search=

Other operations:
- DELETE /provider/deleteUser/:id
- POST /provider/resetUserPassword/:id
- POST /payment/addAmount/:customerId
- GET /provider/getPendingPayment
- GET /provider/analytics

The frontend uses customer.id, customer.wallet and customer.plan.
Plan data includes name and dinnerPrice.
The UI treats wallet >= 0 as paid and wallet < 0 as not paid.
This is frontend display behavior, not confirmation of backend accounting rules.

## Meal wastage
Endpoint:
POST /provider/mealWastageCharge

Frontend thunk sends:
{ "entries": customerId }

The UI confirmation dialog identifies a customer.
The frontend receives totalAmt and customerId in the response and subtracts
totalAmt from the customer's wallet in Redux.

The exact backend formula and meaning of the "entries" field are unknown.
Do not assume it is an array.

## Notifications and feedback
- GET /notifications/getAll
- DELETE /notifications/clearAll
- DELETE /notifications/delete/:id
- POST /notifications/save-token
- DELETE /notifications/delete-token
- POST /notifications/meal-skip
- GET /feedback/status
- POST /feedback

Provider announcements:
POST /provider/announceMsg
Body: { "message": "..." }

## Security and evidence limitations
- The public Firebase API key is configuration, not proof of a secret leak.
- Do not probe private data or attempt to bypass authentication.
- Do not use tokens or call write endpoints during this audit.
- No backend source code, database schema, or private customer records have
  been recovered.
- Static JavaScript reveals frontend behavior, not guaranteed backend rules.
- No original source code has been recovered yet.
- No conclusion about backend security can be made from this bundle alone.

## Recommended recovery actions
Request a formal handover of:
- GitHub repository and ownership
- Netlify site/team ownership
- Domain registrar ownership and transfer authorization
- Backend hosting account access
- Database backup/export
- Firebase project owner access
- Environment variable inventory through secure transfer
- Source assets, build instructions and deployment documentation
- DNS records and billing ownership

Preserve contracts, invoices, messages and payment records.
