# UI Design Guide — TiffinSaaS (Bespoke, Non-AI-Generic)

## Aesthetic Direction
Avoid generic "AI SaaS" defaults (purple/indigo gradients, floating glassmorphism blobs, identical rounded-2xl shadow cards everywhere, or sterile blue dashboards).

TiffinSaaS is a **warm, trustworthy multi-tenant platform for home-kitchen & tiffin services**:
- **White-Label / Tenant-Aware**: Never hardcode a single kitchen's name. Display the active tenant's name (`tenant.name`) in the portal header and browser title.
- **Color Palette**:
  - Canvas: Warm Cream / Alabaster (`#FAF7F2`)
  - Surface: Crisp White (`#FFFFFF`) with subtle warm stone borders (`#E7E5E4`)
  - Primary Accent: Terracotta / Tandoor Saffron (`#EA580C`, hover `#C2410C`)
  - Ink / Primary Text: Deep Espresso Charcoal (`#1C1917`)
  - Muted Text: Warm Stone (`#78716C`)
  - Semantic: Leaf Green (`#15803D`) for `DELIVERED` / `PAID`, Amber (`#B45309`) for `SEEN`, Crimson (`#B91C1C`) for negative wallet / `CANCELLED`.
- **Typography**:
  - Clean sans-serif (`Plus Jakarta Sans`) paired with `tabular-nums` on all prices (`₹1,250.00`), dates, and order counts.
- **Layout & Craft**:
  - Purposeful operational tables for providers (`/a/orders`, `/a/users`, `/a/billing`) with sticky headers and clear bulk-action bars.
  - Calm, mobile-first daily meal card & order flow for customers (`/u`, `/u/menu`, `/u/orders`, `/u/attendance`).
  - Explicit empty states, inline form validation messages under each field, and confirmation dialogs only for destructive or financial actions.
