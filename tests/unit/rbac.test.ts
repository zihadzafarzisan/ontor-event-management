import { describe, expect, it } from "vitest";
import {
  canAccessResource,
  hasMinRole,
  ROLE_LEVEL,
  type UserRole,
} from "@/server/auth/rbac";

describe("RBAC role hierarchy & hasMinRole", () => {
  it("defines strictly ascending privilege levels across all 4 roles", () => {
    expect(ROLE_LEVEL.CLIENT).toBeLessThan(ROLE_LEVEL.COORDINATOR);
    expect(ROLE_LEVEL.COORDINATOR).toBeLessThan(ROLE_LEVEL.ADMIN);
    expect(ROLE_LEVEL.ADMIN).toBeLessThan(ROLE_LEVEL.SUPER_ADMIN);
  });

  it("evaluates the full 4x4 role hierarchy matrix accurately", () => {
    const roles: UserRole[] = ["CLIENT", "COORDINATOR", "ADMIN", "SUPER_ADMIN"];

    const expected: Record<UserRole, Record<UserRole, boolean>> = {
      CLIENT: {
        CLIENT: true,
        COORDINATOR: false,
        ADMIN: false,
        SUPER_ADMIN: false,
      },
      COORDINATOR: {
        CLIENT: true,
        COORDINATOR: true,
        ADMIN: false,
        SUPER_ADMIN: false,
      },
      ADMIN: {
        CLIENT: true,
        COORDINATOR: true,
        ADMIN: true,
        SUPER_ADMIN: false,
      },
      SUPER_ADMIN: {
        CLIENT: true,
        COORDINATOR: true,
        ADMIN: true,
        SUPER_ADMIN: true,
      },
    };

    for (const userRole of roles) {
      for (const minRole of roles) {
        expect(
          hasMinRole(userRole, minRole),
          `hasMinRole(${userRole}, ${minRole})`
        ).toBe(expected[userRole][minRole]);
      }
    }
  });
});

describe("canAccessResource IDOR protection", () => {
  const clientAlice = { id: "user-alice", role: "CLIENT" as const };
  const coordinator = { id: "staff-coord", role: "COORDINATOR" as const };
  const admin = { id: "staff-admin", role: "ADMIN" as const };
  const superAdmin = { id: "staff-super", role: "SUPER_ADMIN" as const };

  it("allows a CLIENT to access their own resource", () => {
    expect(canAccessResource(clientAlice, "user-alice")).toBe(true);
  });

  it("blocks a CLIENT from accessing another user's resource (IDOR)", () => {
    expect(canAccessResource(clientAlice, "user-bob")).toBe(false);
  });

  it("blocks a CLIENT from accessing unowned or guest-submitted resources", () => {
    expect(canAccessResource(clientAlice, null)).toBe(false);
    expect(canAccessResource(clientAlice, undefined)).toBe(false);
    expect(canAccessResource(clientAlice, "")).toBe(false);
  });

  it("allows COORDINATOR, ADMIN, and SUPER_ADMIN to access any resource", () => {
    for (const staff of [coordinator, admin, superAdmin]) {
      expect(canAccessResource(staff, "user-alice")).toBe(true);
      expect(canAccessResource(staff, staff.id)).toBe(true);
      expect(canAccessResource(staff, null)).toBe(true);
      expect(canAccessResource(staff, undefined)).toBe(true);
    }
  });
});
