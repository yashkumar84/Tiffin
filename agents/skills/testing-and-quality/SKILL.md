---
name: testing-and-quality
description: Enforce TypeScript typechecking, linting, unit tests, and integration tests across both api/ and client/.
---

# Testing & Quality Skill

1. **API (`api/`)**:
   - Unit tests (`api/tests/unit/*.test.ts`): test Zod schemas, pricing/wallet math, IST date helpers, and service logic with `bun test`.
   - Integration tests (`api/tests/integration/*.test.ts`): test Hono routes via `app.request("/...", { method, headers, body })` verifying status codes, Zod 400 errors, RBAC 401/403, and DB/service integration.
   - Lint & typecheck: `bun run lint && bun run typecheck`.
2. **Client (`client/`)**:
   - Unit & component integration tests (`client/tests/*.test.tsx`): test Zod form schemas, React Hook Form validation errors, and React Query hooks using Vitest + React Testing Library.
   - Lint & typecheck: `npm run lint && npm run typecheck`.
3. **Definition of Done**:
   - Zero TypeScript errors, zero lint errors, and all unit + integration tests passing before marking any feature complete.

