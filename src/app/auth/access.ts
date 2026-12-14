/**
 * Regular users can reach personal pages and their own sandboxes.
 */
export function isAllowedForUser(pathname: string): boolean {
  return (
    pathname === '/' ||
    pathname.startsWith('/keys') ||
    pathname === '/resources' ||
    pathname.startsWith('/profile') ||
    pathname === '/sandboxes'
  );
}
