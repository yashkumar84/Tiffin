# TiffinSaaS (Multi-Tenant Meal & Tiffin Platform)

Multi-tenant full-stack platform for tiffin kitchens and meal-subscription providers.

## Stack
- **API (`api/`)**: Bun + Hono + TypeScript + Drizzle ORM + PostgreSQL + Zod + Biome + `bun test`
- **Client (`client/`)**: Next.js (App Router) + TypeScript + Tailwind CSS + TanStack Query + Zustand + React Hook Form + Zod + Vitest
- **Agents (`agents/`)**: Engineering best practices, multi-tenancy rules, UI design guide, skills, workflows, and baseline audit specs

## One-Command Run (Docker Compose)
```bash
docker compose up --build
```
- Client: `http://localhost:3000`
- API: `http://localhost:4000/health`
- PostgreSQL: `localhost:5432`

## Local Development
See `agents/AGENTS.md` before building new features.
