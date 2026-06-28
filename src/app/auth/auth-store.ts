/**
 * Auth persistence — token + cached user in localStorage, the single source of
 * truth for session state. No network here; the auth API layer
 * (components/auth) calls these after a successful login/logout.
 *
 * It's an external store: `subscribe` + `getUser`/`getToken` are wired into
 * `useSyncExternalStore` (see use-current-user) so the UI reacts to changes —
 * including logins/logouts in another tab via the `storage` event.
 */

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// Cache the parsed user keyed on its raw string so getUser() returns a stable
// reference between calls — required by useSyncExternalStore (it compares with
// Object.is and would loop on a fresh object every render).
let userCache: { raw: string | null; value: AuthUser | null } = { raw: null, value: null };

function readUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (raw === userCache.raw) return userCache.value;
  let value: AuthUser | null = null;
  if (raw) {
    try {
      value = JSON.parse(raw) as AuthUser;
    } catch {
      value = null;
    }
  }
  userCache = { raw, value };
  return value;
}

export const authStore = {
  getToken: (): string | null => localStorage.getItem(TOKEN_KEY),

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    emit();
  },

  getUser: (): AuthUser | null => readUser(),

  setUser(user: AuthUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    emit();
  },

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    emit();
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  /** Register a change listener; returns an unsubscribe fn (for useSyncExternalStore). */
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

// Cross-tab: a login/logout in another tab updates this one.
window.addEventListener('storage', (e) => {
  if (e.key === TOKEN_KEY || e.key === USER_KEY || e.key === null) emit();
});
