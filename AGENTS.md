# aeryth-web — conventions

Vite + React 19 + TS SPA. **No Next.js/SSR.** React Router v7 (data router), TanStack Query
for server state, **pnpm** via corepack (`pnpm install|dev|build|lint`). Alias `@/*` → `src/*`.

**Commits:** never add a `Co-Authored-By` trailer (no AI/agent co-authors).


## Structure

```
src/
  app/                # this application: wiring + everything tied to OUR backend/auth/shell
    api/              # ALL backend communication: client, endpoints, every service, mock/
    auth/             # store, guards, current-user, access rules
    hooks/            # ALL data hooks (TanStack Query wrappers over api/)
    layout/           # app shell (header, sidebar, …)
    theme/            # provider + toggle (light/dark/system, live OS detection)
    routes/           # route tree   ·   query-client.ts (QueryClient config)
  App.tsx             # single entry: mounts the app, inlines the provider stack + router
  components/<domain>/ # UI only: <domain>-page.tsx + sub-components. NO api/hooks here
  ui-elements/        # design system — app-agnostic UI (ui/ components/ common/ styles/ tokens.ts)
  core/               # thin client-side business rules (plans/quota)
  shared/lib/         # self-contained modules with logic (logger)
  shared/utils/       # stateless one-off helpers (cn)
  types/              # shared types
```

## Philosophy — naming must be honest

- **No `features/`, no one-line wrapper layers.** Domain UI is just `components/<domain>/`. An
  abstraction must earn its place by removing real cognitive load.
- **All API + data hooks live in `app/api/` + `app/hooks/` — no exceptions.** Not
  "centralize the shared ones": a per-domain rule ("move it once a second domain imports it")
  relies on someone noticing, so it rots. One fixed home means there's no placement decision to
  get wrong and nothing to drift. `components/<domain>/` is UI only.
- **`app/` = OUR app; `ui-elements/` = app-agnostic.** If a component needs `useTheme`, our
  API, or our routes, it isn't agnostic — it lives in `app/` (e.g. theme toggle).
- **`core/` is thin** (backend owns real logic). **`lib/` = modules with logic; `utils/` = junk
  drawer.** Don't dump a real module into `utils/`.

## Rules

- **Data**: go through `apiClient` (`app/api/client.ts`) — never raw `fetch`. It adds the bearer
  token, throws `ApiError` on non-2xx, bounces to `/login` on 401. Paths in `app/api/endpoints.ts`.
- **Server state**: TanStack Query only (no Redux/Zustand without a real need).
- **Styling**: import from `@/ui-elements`; keep the brutalist look (CSS vars in
  `styles/globals.css`, light/dark via `data-theme`). Prefer tokens over raw `var(--brutalist-*)`.
- **Theme**: `app/theme/theme-provider.tsx` owns it; default `system` auto-detects + tracks the
  OS live. Read via `useTheme()`, never set `data-theme` by hand.
- **Auth**: persistence in `app/auth/auth-store.ts`, React surface `use-current-user.ts`, route
  rules `access.ts`. Authed pages under `<ProtectedRoute>`; privileged under `<RoleRoute>`
  (regular `user` → `/`, `/keys`, `/profile`).
- **Logging**: use `logger` from `@/shared/lib/logger`, never raw `console.*` (off in prod,
  runtime-controllable).
