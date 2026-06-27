# aeryth-web

Frontend for Aeryth — enterprise AI-usage governance. **Vite + React 19 + TypeScript** SPA,
React Router v7, TanStack Query, brutalist design system. No Next.js / no SSR.

## Getting started

Uses **pnpm** (via corepack — `corepack enable` once if you don't have pnpm).

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

Other scripts:

```bash
pnpm build      # tsc -b + vite build (typecheck + production bundle)
pnpm preview    # serve the production build
pnpm lint       # eslint
```

## Configuration

Backend URL is read from `import.meta.env.VITE_API_URL` (default `http://localhost:3000`).
Set it via a `.env` file or the environment:

```
VITE_API_URL=http://localhost:3000
VITE_INGEST_HOST=ingest.aeryth.dev
```

## In the monorepo (Docker)

Run from the repo root via `./start.sh` / `./start-real.sh`. The frontend container
serves on host port **3001** (container 3000). See `Dockerfile.dev` and the `frontend`
service in `../docker-compose.yml`.

## Project layout

See [AGENTS.md](./AGENTS.md) for architecture and conventions (feature modules, api client,
routing guards, design system).
