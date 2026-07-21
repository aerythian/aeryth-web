/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_INGEST_HOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/**
 * Injected by /config.js, which the container entrypoint rewrites at start from
 * every APP_* variable, stripped of the prefix. Values are always strings and
 * any of them may be absent, so read them defensively.
 */
interface Window {
  readonly __AERYTH_CONFIG__?: Readonly<Record<string, string | undefined>>;
}
