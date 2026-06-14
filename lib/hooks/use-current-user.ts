"use client";

import { useEffect, useState } from "react";
import { authService, type User } from "@/lib/services/auth.service";

export type Role = "user" | "admin" | "dpo";

/**
 * Current signed-in user + role helpers, read from the cached auth user.
 * `ready` is false until the client effect has run (avoids SSR/CSR mismatch);
 * gate role-sensitive UI on `ready` so nothing flashes the wrong access level.
 *
 * RBAC: admin and dpo are equivalent — both get every feature. Regular `user`
 * only gets the dashboard (their own data), profile and API keys.
 */
export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(authService.getUser());
    setReady(true);
  }, []);

  const role = (user?.role?.toLowerCase() as Role | undefined) ?? undefined;
  const isPrivileged = role === "admin" || role === "dpo"; // full access
  const isUser = ready && role === "user";

  return { user, role, ready, isPrivileged, isUser };
}
