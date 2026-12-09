# Workflow 02: Verify, Lint & Test

Run all checks before completing any task:

1. **API Checks** (inside `api/`):
   - `bun run typecheck`
   - `bun run lint`
   - `bun test`
2. **Client Checks** (inside `client/`):
   - `npm run typecheck`
   - `npm run lint`
   - `npm test`
3. **Docker Compose Smoke Check** (at repo root):
   - `docker compose config` (validates compose file)
   - `docker compose up --build` (verifies Postgres, API `/health`, and Next.js client start cleanly)

