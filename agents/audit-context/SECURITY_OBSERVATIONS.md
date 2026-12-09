# Security & Validation Observations (Frontend vs. Backend)

> **Important**: Static inspection of `../app.js` only shows **frontend** checks. Server-side enforcement on `mop-management-system.onrender.com` is **UNKNOWN** and must be designed properly from scratch in the independent rebuild.

---

## 1. Frontend-Only Protections Observed
- **Role Guards (`HQe`, `PQe`)**: Client-side React Router wrappers check `user.role === "CUSTOMER"` or `"PROVIDER"` and redirect. In the rebuild, **every** `/provider/*`, `/plans` write, `/payment/*`, and `/order/*` endpoint must enforce role authorization on the backend.
- **Order Edit/Cancel Window (`/u/orders`)**: Frontend disables Edit/Cancel if `status !== "PLACED"` or `orderDate < today` (UTC). Backend must enforce cutoff times and state transitions server-side.
- **Wallet & Pricing Trust**: Frontend sends `{ amount }` on top-up and `{ items, type, isAddOn }` on order placement (never sending a client-computed price). Ensure the new backend **always** computes `totalAmt` server-side from the customer's assigned `plan` and server config, and rejects negative/non-finite top-up amounts.

---

## 2. Token & Session Handling Observations
- **Access Token in `localStorage`**: `localStorage.getItem("token")` is vulnerable to XSS if any script injection occurs. In the rebuild, consider keeping the access token in memory + refresh token in an `HttpOnly; Secure; SameSite=Lax` cookie, and adding strict CSP headers.
- **403 Refresh Interceptor**: The bundle retries on HTTP `403` via `POST /auth/refresh`. Standardize on `401 Unauthorized` for expired/invalid JWTs and `403 Forbidden` for insufficient role permissions so permission errors don't trigger unnecessary refresh loops.
- **Socket.IO Authentication**: The frontend connects with `query: { userId: e.userId }`. In the rebuild, authenticate Socket.IO connections using the verified JWT (e.g., `auth: { token }`) and join rooms server-side from the authenticated `user.id` / `user.role` rather than trusting a client-supplied `userId` query param.

---

## 3. Data Privacy & Auditability
- **No Payment Ledger in Frontend**: Adding `wallet_transactions` in the rebuild ensures every wallet credit, meal debit, and wastage charge is traceable and auditable.
- **Password Resets**: `POST /provider/resetUserPassword/:id` exists in the UI; in the rebuild, generate a secure random temporary password or one-time reset link rather than a predictable static default.

