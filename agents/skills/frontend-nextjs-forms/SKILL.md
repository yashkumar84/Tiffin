---
name: frontend-nextjs-forms
description: Build Next.js App Router pages, custom hooks, and <=200-line components using TanStack Query, Zustand, React Hook Form, Zod, and the TiffinSaaS UI Design Guide.
---

# Frontend Skill: Next.js + Hooks + RHF + Zod

1. **Component Size & Structure**:
   - **Hard cap: <= 200 lines per component file.** Break pages into small, single-purpose feature components under `src/features/<domain>/components/`.
2. **Custom Hooks & Minimal `useEffect`**:
   - Put all `useQuery` / `useMutation` logic into custom hooks under `src/features/<domain>/hooks/`.
   - **Avoid `useEffect`**: Never use `useEffect` for fetching, filtering/derived state, or resetting state on prop changes. Use `useQuery`, inline derived values, `key` props, and `useMutation` callbacks instead.
3. **Forms**:
   - Every form MUST use `useForm<SchemaType>({ resolver: zodResolver(schema) })`.
   - Display field-level errors (`errors.field?.message`) directly below inputs and disable submit while `isPending`.
4. **Server & Client State**:
   - Use TanStack Query with keys from `src/lib/query-keys.ts`. Never copy API lists into Zustand.
   - Keep only `authStore` and ephemeral UI state (`uiStore`) in Zustand.
5. **UI Craft**:
   - Use accessible Radix/shadcn primitives (`Dialog`, `Sheet`, `DropdownMenu`, `Tabs`) + `sonner` toasts + `@tanstack/react-table`.
   - Follow `agents/UI_DESIGN_GUIDE.md` (warm cream `#FAF7F2`, terracotta `#EA580C`, espresso `#1C1917`, `tabular-nums` for `₹` amounts).
