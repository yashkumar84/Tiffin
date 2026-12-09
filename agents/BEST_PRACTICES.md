# Engineering Best Practices — TiffinSaaS (Multi-Tenant)

## 1. Multi-Tenancy Rules (Critical)
- **Shared Database, Strict `tenant_id` Isolation**:
  - Every tenant-owned table (`users`, `plans`, `customers`, `menus`, `orders`, `wallet_transactions`, `notifications`, `feedback`, `qr_tokens`) MUST include a non-null `tenant_id` foreign key referencing `tenants.id`.
  - **Subdomain Routing**: Each tenant runs on `<tenantSlug>.<ROOT_DOMAIN>` (e.g., `annapurna.domain.com` or `annapurna.localhost:3000`). Both customers (`/u/*`) and kitchen admins (`/a/*`) access their tenant on that subdomain.
  - Every query (`SELECT`, `UPDATE`, `DELETE`) MUST filter by `eq(table.tenantId, authUser.tenantId)`.
  - **Never trust `tenantId` from request body or query params** for authenticated users—always derive `tenantId` from the verified JWT (`c.get("user").tenantId`) and verify it matches the subdomain tenant if present.
  - Unique constraints like user email or QR tokens should be scoped per tenant where appropriate (`unique(tenant_id, email)`), so the same email can belong to different kitchens if needed.
  - Roles: `SUPER_ADMIN` (platform-level tenant onboarding, optional), `PROVIDER` (kitchen admin scoped to `tenantId`), `CUSTOMER` (member scoped to `tenantId`).
- **Tenant Branding & Timezone**:
  - Never hardcode a single kitchen name in UI or API responses; render `tenant.name` from the active tenant/session.
  - Use `tenant.timezone` (default `Asia/Kolkata`) for "today's menu", order cutoffs, and attendance calendars.

---

## 2. Core Engineering Principles
- **TypeScript strict mode** (`"strict": true`) in both `api/` and `client/`. No `any` without a justified comment.
- **Prefer `interface` over `type`** for all object shapes, service/repository DTOs, API response contracts, and React component props (use `type` only for unions, primitives, or `z.infer<typeof schema>`).
- **Environment variables validated at startup** using Zod (`api/src/config/env.ts` and `client/src/config/env.ts`).
- **Layered Architecture**:
  - Backend: `routes` -> `validators (Zod)` -> `handlers` -> `services` -> `repositories (Drizzle)`.
  - Frontend: `app/` (pages/layouts) -> `features/` (domain components + hooks) -> `lib/` (API client, query keys, schemas).

---

## 3. Backend (`api/` — Bun + Hono + Drizzle ORM)
- **Every API endpoint MUST validate** `json`, `query`, and `param` inputs with Zod (`@hono/zod-validator`).
- **Drizzle ORM + PostgreSQL**:
  - Use `db.transaction(async (tx) => ...)` for **all** multi-step mutations (especially wallet top-ups, meal debits, wastage charges, and `wallet_transactions` ledger inserts).
  - Never trust client-supplied prices; compute `totalAmt` server-side from the tenant's `plans` and server config.
- **Custom Authentication & RBAC**:
  - Password hashing with `Bun.password.hash` (Argon2id).
  - Short-lived JWT access token (`{ sub, tenantId, role, email }`) + `HttpOnly; SameSite=Lax` refresh token cookie.
  - Middleware `requireAuth` (`401`) and `requireRole(...)` (`403`).
- **Testing & Linting**:
  - Biome (`bun run lint`) + TypeScript (`bun run typecheck`) + `bun test` (unit + Hono `app.request` integration tests, including cross-tenant isolation tests).

---

## 4. Frontend (`client/` — Next.js App Router + React)
- **Next.js App Router**: Server Components by default; `"use client"` only for interactive forms, modals, charts, and hooks.
- **Component Size Limit (<= 200 Lines)**: Every React component file MUST stay **under 200 lines**. Split large screens into focused subcomponents (`features/<domain>/components/`) and custom hooks (`features/<domain>/hooks/`).
- **Minimal `useEffect` + Custom Hooks First**:
  - **Do NOT use `useEffect`** for data fetching (use TanStack Query `useQuery`), derived state (compute directly during render), or responding to user events (handle in `onClick`/`onSubmit` or `useMutation.onSuccess`).
  - Reserve `useEffect` strictly for external system synchronization (Socket.IO listeners, camera/QR scanner lifecycle).
  - Encapsulate domain queries, mutations, and UI orchestration inside custom hooks (`useMenu`, `useCustomerOrders`, `useProviderBilling`, etc.).
- **UI Primitives**: Use **Radix UI / shadcn/ui** primitives + Tailwind CSS + `lucide-react` + `sonner` + `@tanstack/react-table` + `recharts`, styled per `agents/UI_DESIGN_GUIDE.md`.
- **TanStack React Query**: All server state, centralized query keys in `client/src/lib/query-keys.ts` (scoped by `tenantId` where relevant).
- **Zustand**: Ephemeral client/UI state only (`authStore` with `accessToken`, `user`, `tenant`; UI drawer/modal state).
- **React Hook Form + Zod**: **Every** form MUST use `useForm` + `zodResolver(schema)`.
- **Testing & Linting**: ESLint (`npm run lint`), TypeScript (`npm run typecheck`), Vitest + React Testing Library (`npm test`).
