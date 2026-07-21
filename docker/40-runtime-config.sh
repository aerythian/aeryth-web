#!/bin/sh
# Rewrites the client's runtime config from the environment, on every container
# start. This is what makes the API URL a run-time knob: Vite inlines
# import.meta.env at compile time, so the value cannot come from the bundle.
#
# nginx's own entrypoint executes everything in /docker-entrypoint.d before
# starting the server, so no custom CMD/ENTRYPOINT is needed.
set -eu

: "${API_URL:?API_URL must be set to the aeryth-back base URL (no trailing slash)}"

# The value lands inside a double-quoted JS string literal.
escaped=$(printf '%s' "$API_URL" | sed 's/\\/\\\\/g; s/"/\\"/g')

cat > /usr/share/nginx/html/config.js <<EOF
window.__AERYTH_CONFIG__ = { apiUrl: "$escaped" };
EOF

echo "runtime config: apiUrl=$API_URL"
