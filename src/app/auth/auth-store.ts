/**
 * Auth state for the UI — the cached user, the single client-side signal for
 * routing ("is someone logged in?"). The actual session token lives ONLY in the
 * backend's httpOnly `auth-token` cookie (JS can't read it, so XSS can't steal
 * it). This store holds no secret — just non-sensitive display/role data.
 *
 * It's an external store: `subscribe` + `getUser` are wired into
 * `useSyncExternalStore` (see use-current-user) so the UI reacts to changes —
 * including login/logout in another tab via the `storage` event.
 */

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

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
  getUser: (): AuthUser | null => readUser(),

  setUser(user: AuthUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    emit();
  },

  clear(): void {
    localStorage.removeItem(USER_KEY);
    emit();
  },

  /** Routing signal only — the cookie is the real proof of auth (enforced server-side). */
  isAuthenticated(): boolean {
    return !!localStorage.getItem(USER_KEY);
  },

  /** Register a change listener; returns an unsubscribe fn (for useSyncExternalStore). */
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

// Cross-tab: a login/logout in another tab updates this one.
window.addEventListener('storage', (e) => {
  if (e.key === USER_KEY || e.key === null) emit();
});
