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
  headers?: Record<string, string>;
}

const CSRF_COOKIE = 'csrf-token';
const CSRF_HEADER = 'X-CSRF-Token';
const UNSAFE_METHODS = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function readCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie.split('; ').find((part) => part.startsWith(prefix));
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

async function ensureCsrfToken(signal?: AbortSignal): Promise<string> {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) return existing;

  const res = await fetch(buildUrl('/api/auth/csrf'), {
    method: 'GET',
    credentials: 'include',
    signal,
  });
  if (!res.ok) throw new ApiError(res.status, 'Unable to initialize CSRF protection');

  const issued = readCookie(CSRF_COOKIE);
  if (!issued) throw new ApiError(403, 'Missing CSRF token');
  return issued;
}

async function requestResponse(method: string, path: string, body?: unknown, opts: RequestOptions = {}): Promise<Response> {
  const headers: Record<string, string> = { ...opts.headers };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (UNSAFE_METHODS.has(method) && !opts.anonymous) {
    headers[CSRF_HEADER] = await ensureCsrfToken(opts.signal);
  }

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
      message = Array.isArray(data?.message) ? data.message.join(', ') : (data?.message ?? data?.error?.message ?? message);
    } catch {
      // non-JSON error body — keep statusText
    }
    throw new ApiError(res.status, message);
  }

  return res;
}

async function request<T>(method: string, path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
  const res = await requestResponse(method, path, body, opts);
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Central fetch wrapper: base URL, bearer auth, JSON, typed errors, 401 handling. */
export const apiClient = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>('GET', path, undefined, opts),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('POST', path, body, opts),
  postResponse: (path: string, body: unknown, opts?: RequestOptions) => requestResponse('POST', path, body, opts),
  put: <T>(path: string, body: unknown, opts?: RequestOptions) => request<T>('PUT', path, body, opts),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('PATCH', path, body, opts),
  delete: <T>(path: string, opts?: RequestOptions) => request<T>('DELETE', path, undefined, opts),
};
