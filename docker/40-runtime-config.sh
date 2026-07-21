#!/bin/sh
# Publishes the container's environment to the browser, on every start. This is
# what makes configuration a run-time knob: Vite inlines import.meta.env at
# compile time, so these values cannot come from the bundle.
#
# Generic on purpose — nothing here knows about any particular setting. Every
# APP_* variable is exposed under its bare name, so adding one is a platform
# change alone:
#
#   APP_API_URL=https://api.example.com  ->  window.__AERYTH_CONFIG__.API_URL
#
# Only APP_* is published, so the container's other variables (secrets included)
# never reach the client.
#
# nginx's own entrypoint executes everything in /docker-entrypoint.d before
# starting the server, so no custom CMD/ENTRYPOINT is needed.
set -eu

PREFIX=APP_
OUTPUT=/usr/share/nginx/html/config.js

# awk rather than a shell loop with eval: it splits on the first '=' only, so
# values containing '=' survive, and it escapes into the JS string literal.
env | awk -v prefix="$PREFIX" '
  BEGIN { printf "window.__AERYTH_CONFIG__ = {"; sep = "" }
  {
    eq = index($0, "=")
    if (eq == 0) next
    key = substr($0, 1, eq - 1)
    if (index(key, prefix) != 1) next
    value = substr($0, eq + 1)
    gsub(/\\/, "\\\\", value)
    gsub(/"/, "\\\"", value)
    printf "%s\"%s\":\"%s\"", sep, substr(key, length(prefix) + 1), value
    sep = ","
  }
  END { print "};" }
' > "$OUTPUT"

# Echo what was published so a misnamed variable is visible in the logs rather
# than surfacing later as an app that silently talks to the wrong host.
published=$(env | sed -n "s/^$PREFIX\([A-Za-z0-9_]*\)=.*/\1/p" | tr '\n' ' ')
if [ -z "$published" ]; then
  echo "runtime config: WARNING - no ${PREFIX}* variable set, the app will fall back to its build-time defaults"
else
  echo "runtime config: published $published"
fi
