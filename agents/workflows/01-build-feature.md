# Workflow 01: Build a Feature End-to-End

1. Read the feature specification in `agents/audit-context/` (`ROUTES_AND_COMPONENTS.md`, `BUSINESS_WORKFLOWS.md`, `BILLING_AND_PAYMENTS.md`, `DATA_MODEL_PROPOSAL.md`).
2. Confirm any open business rules in `agents/audit-context/OPEN_QUESTIONS.md` with the user if not yet decided.
3. **Backend (`api/`)**:
   - Add/update Drizzle schema in `api/src/db/schema/` (if needed) and generate migration.
   - Create Zod validation schemas in `api/src/modules/<domain>/<domain>.schema.ts`.
   - Implement repository + service + Hono routes with `requireAuth` / `requireRole` and `zValidator`.
   - Write unit tests + Hono `app.request` integration tests.
4. **Frontend (`client/`)**:
   - Define Zod form/API schemas and query keys in `client/src/lib/`.
   - Build React Query hooks (`useQuery` / `useMutation`).
   - Build UI components following `agents/UI_DESIGN_GUIDE.md` and `React Hook Form + zodResolver`.
   - Write Vitest + React Testing Library tests for form validation and key interactions.
5. Run Workflow 02 (`agents/workflows/02-verify-and-test.md`).

