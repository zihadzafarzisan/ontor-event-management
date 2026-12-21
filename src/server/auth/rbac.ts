export type UserRole = "CLIENT" | "COORDINATOR" | "ADMIN" | "SUPER_ADMIN";

export const ROLE_LEVEL: Record<UserRole, number> = {
  CLIENT: 1,
  COORDINATOR: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export function hasMinRole(userRole: UserRole, minRole: UserRole): boolean {
  return ROLE_LEVEL[userRole] >= ROLE_LEVEL[minRole];
}

export function canAccessResource(
  user: { id: string; role: UserRole },
  ownerUserId?: string | null
): boolean {
  if (hasMinRole(user.role, "COORDINATOR")) {
    return true;
  }
  return Boolean(ownerUserId && ownerUserId === user.id);
}
