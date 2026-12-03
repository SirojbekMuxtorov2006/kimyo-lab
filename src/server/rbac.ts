import { getCurrentUser, type Role, type UserRow } from "./auth";
import { fail } from "./http";

export async function requireAuth(): Promise<{ user: UserRow; error: null } | { user: null; error: Response }> {
  const user = await getCurrentUser();
  if (!user) return { user: null, error: fail("unauthorized", 401) };
  return { user, error: null };
}

export async function requireRole(
  allowed: readonly Role[]
): Promise<{ user: UserRow; error: null } | { user: null; error: Response }> {
  const user = await getCurrentUser();
  if (!user) return { user: null, error: fail("unauthorized", 401) };
  if (!allowed.includes(user.role)) return { user: null, error: fail("forbidden", 403) };
  return { user, error: null };
}
