# Production image — Vite + React Router SPA, built with pnpm, served by nginx.
FROM node:22-alpine AS build
WORKDIR /app

# Activate the pnpm version pinned in package.json's "packageManager" field.
RUN corepack enable

# Deps layer (cached as long as the manifests don't change).
# pnpm-workspace.yaml carries the build-script allowlist (esbuild) used at install.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# VITE_* are inlined into the client bundle at build time, so the real hosts must
# be present HERE (passed as build-args by CI). Setting them on the running
# container has no effect — the values are already compiled into the JS.
ARG VITE_API_URL
ARG VITE_INGEST_HOST=ingest.aeryth.dev

# Fail loudly rather than shipping a broken bundle. src/app/api/endpoints.ts:2
# guards with `??`, which does NOT catch an empty string: an empty VITE_API_URL
# compiles to same-origin relative paths that 404 against nginx instead of ever
# reaching the backend, with no error in the console.
RUN test -n "$VITE_API_URL" || { echo "ERROR: VITE_API_URL build-arg is required (set the repo variable)" >&2; exit 1; }

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_INGEST_HOST=$VITE_INGEST_HOST
RUN pnpm build

FROM nginx:alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# 3000 to match SERVICE_FQDN_WEB_3000 in docker-compose.prod.yml.
EXPOSE 3000
