import { describe, expect, it } from "vitest";
import { canAccessDashboardDestination, getRoleDashboardPath, hasRequiredRole } from "@/lib/auth/role-policy";

describe("dashboard role policy", () => {
  it("routes every role to its own dashboard", () => {
    expect(getRoleDashboardPath("ADMIN")).toBe("/portal/admin");
    expect(getRoleDashboardPath("TUTOR")).toBe("/portal/tutor");
    expect(getRoleDashboardPath("PARENT")).toBe("/portal/parent");
    expect(getRoleDashboardPath("STUDENT")).toBe("/portal/student");
    expect(getRoleDashboardPath("PROSPECT")).toBe("/portal/prospect");
  });

  it("performs exact role membership checks", () => {
    expect(hasRequiredRole("ADMIN", ["ADMIN"])).toBe(true);
    expect(hasRequiredRole("PARENT", ["ADMIN"])).toBe(false);
  });

  it("keeps the overview open while requiring approval for other dashboard sections", () => {
    expect(canAccessDashboardDestination("PENDING", "/portal/parent", "/portal/parent")).toBe(true);
    expect(canAccessDashboardDestination("PENDING", "/portal/parent/classes", "/portal/parent")).toBe(false);
    expect(canAccessDashboardDestination("REJECTED", "/portal/parent/profile", "/portal/parent")).toBe(false);
    expect(canAccessDashboardDestination("APPROVED", "/portal/parent/classes", "/portal/parent")).toBe(true);
  });
});
