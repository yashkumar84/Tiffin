# Proposed Data Model & API Architecture

> **Purpose**: Clean, owner-controlled database schema and API design for rebuilding Minipahadganj independently. Covers all entities observed in `app.js` plus recommended additions (such as a `wallet_transactions` ledger) to address gaps in the original app.

---

## 1. Core Relational Schema (PostgreSQL Recommended)

### `users`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` PK | User ID |
| `name` | `VARCHAR(120)` | Display name |
| `email` | `VARCHAR(255)` UNIQUE | Login identifier |
| `password_hash` | `TEXT` | Argon2id or bcrypt hash |
| `role` | `ENUM('CUSTOMER', 'PROVIDER')` | Role-based access control |
| `created_at` | `TIMESTAMPTZ` | |

### `plans`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` PK | |
| `name` | `VARCHAR(100)` | e.g., `"Monthly Veg"` |
| `monthly_price` | `NUMERIC(10,2)` | |
| `breakfast_price` | `NUMERIC(10,2)` | |
| `lunch_price` | `NUMERIC(10,2)` | |
| `dinner_price` | `NUMERIC(10,2)` | |
| `is_default` | `BOOLEAN` | Default plan flag |
| `created_at` | `TIMESTAMPTZ` | |

### `customers`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` PK | Referenced as `customer.id` across `/provider/*` and `/order/*` |
| `user_id` | `UUID` FK -> `users.id` UNIQUE | 1:1 with customer user |
| `plan_id` | `UUID` FK -> `plans.id` NULLABLE | Assigned meal plan |
| `wallet` | `NUMERIC(10,2)` DEFAULT `0` | Current balance (negative = dues owed) |
| `phone_no` | `VARCHAR(20)` NULLABLE | |
| `address` | `TEXT` NULLABLE | |

### `menus`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` PK | |
| `date` | `DATE` | Menu date (business timezone, e.g. `Asia/Kolkata`) |
| `type` | `ENUM('BREAKFAST', 'LUNCH', 'DINNER')` | Meal slot |
| `options` | `JSONB` (`string[]`) | Available dish names |
| `special` | `BOOLEAN` DEFAULT `false` | `REGULAR` vs `SPECIAL` |
| `created_at` | `TIMESTAMPTZ` | |

### `orders`
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` PK | |
| `customer_id` | `UUID` FK -> `customers.id` | |
| `menu_id` | `UUID` FK -> `menus.id` NULLABLE | Optional link to menu snapshot |
| `date` | `DATE` | Service date |
| `type` | `ENUM('BREAKFAST', 'LUNCH', 'DINNER')` | |
| `items` | `JSONB` (`string[]`) | Selected items (or normalized `{ name, qty }[]` in v2) |
| `is_add_on` | `BOOLEAN` DEFAULT `false` | Extra/guest plate flag |
| `ordered_for` | `VARCHAR(120)` NULLABLE | Required when `is_add_on = true` |
| `message` | `TEXT` NULLABLE | Note to provider |
| `status` | `ENUM('PLACED', 'SEEN', 'APPROVED', 'DELIVERED', 'CANCELLED')` | Lifecycle state |
| `total_amt` | `NUMERIC(10,2)` | Server-computed price at order/delivery time |
| `paid` | `BOOLEAN` DEFAULT `false` | Whether settled |
| `created_at` | `TIMESTAMPTZ` | |

### `wallet_transactions` *(Recommended New Table — Fixes Missing Payment History)*
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `UUID` PK | |
| `customer_id` | `UUID` FK -> `customers.id` | |
| `order_id` | `UUID` FK -> `orders.id` NULLABLE | Linked order if debit |
| `kind` | `ENUM('TOP_UP', 'MEAL_DEBIT', 'WASTAGE_CHARGE', 'REFUND', 'ADJUSTMENT')` | Ledger type |
| `amount` | `NUMERIC(10,2)` | Signed (`+` credit, `-` debit) |
| `balance_after` | `NUMERIC(10,2)` | Snapshot after transaction |
| `note` | `TEXT` NULLABLE | e.g., `"Cash top-up"`, `"Missed lunch charge"` |
| `created_by` | `UUID` FK -> `users.id` | Provider or system |
| `created_at` | `TIMESTAMPTZ` | |

### Supporting Tables
- **`notifications`**: `id`, `user_id` (FK -> `users.id`), `title`, `message`, `is_read`, `created_at`.
- **`fcm_tokens`**: `id`, `user_id` (FK -> `users.id`), `token` UNIQUE, `created_at`.
- **`feedback`**: `id`, `customer_id` (FK -> `customers.id`), `rating` (`1..5`), `custom_messages` (`JSONB`), `suggestion` (`TEXT`), `created_at`.
- **`qr_tokens`**: `id`, `token` UNIQUE, `menu_id` (FK -> `menus.id`), `expires_at`, `created_by` (FK -> `users.id`).

---

## 2. Recommended Independent Architecture
- **Frontend**: React + Vite + TypeScript + Tailwind CSS + TanStack Query (or Redux Toolkit) + Socket.IO client.
- **Backend**: Node.js (Express/Fastify + TypeScript) or Python (FastAPI) with Prisma/SQLAlchemy, JWT access tokens + HTTP-only refresh cookies, and Socket.IO for real-time order/menu/wallet updates.
- **Database**: Managed PostgreSQL (Supabase, Neon, or RDS) with atomic DB transactions (`BEGIN ... COMMIT`) whenever updating `customers.wallet` + inserting into `wallet_transactions`.
- **Push Notifications**: New owner-controlled Firebase project for FCM Web Push (optional; can be added in Phase 2).

