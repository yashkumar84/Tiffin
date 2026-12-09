# TiffinSaaS — Agent Instructions

Welcome to the **TiffinSaaS** multi-tenant tiffin & meal-management platform workspace.

## Mandatory Reading Order (Before Writing Any Code)
1. Read `agents/BEST_PRACTICES.md` — Non-negotiable multi-tenancy, architecture, validation, state, auth, and testing rules.
2. Read `agents/UI_DESIGN_GUIDE.md` — Visual design system so the UI looks bespoke and authentic, never generic AI-generated.
3. Read the relevant skill in `agents/skills/`:
   - `agents/skills/backend-hono-drizzle/SKILL.md`
   - `agents/skills/frontend-nextjs-forms/SKILL.md`
   - `agents/skills/testing-and-quality/SKILL.md`
4. Follow the build workflow in `agents/workflows/01-build-feature.md` and verify with `agents/workflows/02-verify-and-test.md`.
5. Reference the reverse-engineered baseline product specs in `agents/audit-context/` (from the original single-tenant audit; adapt **every** table, route, and query to be `tenant_id`-scoped).

## Workspace Layout
- `api/` — Bun + Hono + TypeScript + Drizzle ORM + PostgreSQL + Zod (multi-tenant)
- `client/` — Next.js (App Router) + TypeScript + Tailwind CSS + TanStack Query + Zustand + React Hook Form + Zod
- `agents/` — Skills, workflows, best practices, and baseline audit specs
- `docker-compose.yml` — One-command local stack (`postgres`, `api`, `client`)
