/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_INGEST_HOST?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Injected by /config.js, which the container entrypoint rewrites from $API_URL. */
interface Window {
  readonly __AERYTH_CONFIG__?: {
    readonly apiUrl?: string;
  };
}
