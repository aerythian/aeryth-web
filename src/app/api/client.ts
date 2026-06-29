import { API_BASE_URL } from './endpoints';
import { authStore } from '../auth/auth-store';

/** Thrown for any non-2xx response. Carries the HTTP status + parsed message. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  /** Query params appended to the URL (undefined/null values are skipped). */
  params?: Record<string, string | number | undefined | null>;
  /** Auth endpoints (login/register): a 401 is a credential error, not an
   * expired session — skip the clear-and-bounce so the real message surfaces. */
  anonymous?: boolean;
  signal?: AbortSignal;
}

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  opts: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(buildUrl(path, opts.params), {
    method,
    headers,
    // Session lives in the httpOnly `auth-token` cookie — sent automatically.
    // No token in JS (XSS can't steal it).
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: opts.signal,
  });

  // Session expired / invalid / revoked: drop the local user flag and bounce to login once.
  if (res.status === 401 && !opts.anonymous) {
    authStore.clear();
    if (!window.location.pathname.startsWith('/login')) {
      const redirect = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?redirect=${redirect}`;
    }
    throw new ApiError(401, 'Session expired');
  }

  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = await res.json();
      // NestJS returns `message` as a string or a string[] (validation errors).
      message = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message ?? message);
    } catch {
      // non-JSON error body — keep statusText
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Central fetch wrapper: base URL, bearer auth, JSON, typed errors, 401 handling. */
export const apiClient = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>('GET', path, undefined, opts),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('POST', path, body, opts),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('PATCH', path, body, opts),
  delete: <T>(path: string, opts?: RequestOptions) => request<T>('DELETE', path, undefined, opts),
};
