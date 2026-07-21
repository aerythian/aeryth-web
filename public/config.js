// Placeholder for the dev server, where no container entrypoint runs.
// In production docker/40-runtime-config.sh overwrites this file at container
// start from $API_URL, so one image can point at any backend without a rebuild.
// Leaving it empty makes endpoints.ts fall back to VITE_API_URL.
window.__AERYTH_CONFIG__ = {};
