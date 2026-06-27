# aeryth-web — conventions

Vite + React 19 + TypeScript SPA. **No Next.js, no SSR.** Routing is React Router v7
(data router), server state is TanStack Query, package manager is **pnpm** (run via
corepack — `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm lint`).

## Architecture — feature-based modules

```
src/
  app/            # wiring: providers, query-client, router
  shared/         # cross-cutting: api client, auth store, routing guards, layout, theme, lib
  design-system/  # reusable brutalist UI primitives + theme tokens (import via "@/design-system")
  features/<name>/
    api/          # typed calls built on shared/api/client (apiClient)
    hooks/        # TanStack Query hooks wrapping the api/
    components/   # feature-local components
    routes/       # page components mounted in app/router.tsx
```

Path alias: `@/*` → `src/*`.

## Rules

- **Data access** goes through `apiClient` (`shared/api/client.ts`) — never call `fetch`
  directly. It injects the bearer token, throws `ApiError` on non-2xx, and bounces to
  `/login` on 401. Endpoint paths live in `shared/api/endpoints.ts`.
- **Server state** is TanStack Query only. No Redux/Zustand unless a real client-state need
  appears. Query keys come from `shared/lib/query-keys.ts`.
- **Styling**: import primitives + tokens from `@/design-system`. Keep the brutalist look
  (CSS variables in `design-system/styles/globals.css`, light/dark via `data-theme`). Prefer
  the `colors`/`surfaces` tokens over raw `var(--brutalist-*)` strings.
- **Auth**: token/user persistence is `shared/auth/auth-store.ts`; the React surface is
  `features/auth/hooks/use-auth.ts` (`useCurrentUser`, `useLogin`, `useRegister`, `useLogout`).
- **Routing**: add pages under `features/<name>/routes/` and register them in
  `app/router.tsx`. Authenticated pages sit under `<ProtectedRoute>`; privileged-only pages
  nest under `<RoleRoute>` (regular `user` is confined to `/`, `/keys`, `/profile`).

## Status

The login → dashboard slice is the canonical reference. Most pages are still `<StubPage>`
placeholders pending the page-porting pass.
