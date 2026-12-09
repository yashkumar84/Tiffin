---
name: backend-hono-drizzle
description: Build and extend the multi-tenant Bun + Hono + Drizzle ORM + PostgreSQL backend with Zod validation on every route, strict tenant_id isolation, and atomic wallet transactions.
---

# Backend Skill: Multi-Tenant Bun + Hono + Drizzle + Zod

1. **Module Structure** (per domain under `api/src/modules/<domain>/`):
   - `<domain>.schema.ts` — Zod schemas for `json`, `query`, `param`.
   - `<domain>.routes.ts` — Hono router attaching `requireAuth`, `requireRole`, and `zValidator(...)`.
   - `<domain>.service.ts` — Pure business rules (pricing, cutoff checks, state transitions).
   - `<domain>.repo.ts` — Drizzle queries & `db.transaction()` calls.
2. **Mandatory Tenant Isolation**:
   - Every repository method MUST accept `tenantId: string` from `c.get("user").tenantId` and include `eq(table.tenantId, tenantId)` in every `WHERE` clause.
   - Always write an integration test verifying Tenant A cannot read/modify Tenant B's records.
3. **Mandatory Validation**:
   - Every `POST`, `PATCH`, `PUT`, `DELETE`, and parameterized `GET` route MUST use `zValidator("json" | "query" | "param", schema)`.
4. **Wallet Integrity**:
   - Every wallet balance change MUST update `customers.wallet` AND insert a `wallet_transactions` row (with `tenantId`) inside the same `db.transaction(async (tx) => ...)`.
5. **Error Handling**:
   - Throw typed `AppError(statusCode, message)` caught by Hono's global `app.onError` handler returning `{ success: false, message }`.
