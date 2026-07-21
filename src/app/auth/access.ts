/**
 * Access policy (authorization). Regular `user` accounts may only reach the
 * dashboard, their API keys and their profile; admin/dpo get everything.
 */
export const USER_ALLOWED_PATHS = new Set(['/app', '/keys', '/profile']);

export function isAllowedForUser(pathname: string): boolean {
  return pathname === '/app' || pathname.startsWith('/keys') || pathname.startsWith('/profile');
}
