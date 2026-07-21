// Placeholder for the dev server, where no container entrypoint runs.
// In production docker/40-runtime-config.sh overwrites this file at container
// start with every APP_* variable, so one image serves any environment.
// Leaving it empty makes the app fall back to its VITE_* build-time defaults.
window.__AERYTH_CONFIG__ = {};
