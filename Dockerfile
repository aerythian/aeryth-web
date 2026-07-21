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

# No VITE_* build-args on purpose: the backend URL is a run-time knob, read from
# /config.js at container start (see docker/40-runtime-config.sh). The image is
# environment-agnostic — the same artifact ships to every deployment.
RUN pnpm build

FROM nginx:alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# nginx's entrypoint runs everything in /docker-entrypoint.d before starting.
COPY docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh
# Set here rather than relying on the checkout's file mode, which does not
# survive a Windows working tree.
RUN chmod +x /docker-entrypoint.d/40-runtime-config.sh
COPY --from=build /app/dist /usr/share/nginx/html
# 3000 to match SERVICE_FQDN_WEB_3000 in docker-compose.prod.yml.
EXPOSE 3000
