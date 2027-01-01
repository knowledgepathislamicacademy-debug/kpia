import { describe, expect, it } from "vitest";
import { DASHBOARD_NAVIGATION } from "@/config/dashboard-navigation";

describe("role dashboard navigation", () => {
  it("defines a separate navigation set for each supported role", () => {
    expect(Object.keys(DASHBOARD_NAVIGATION).sort()).toEqual(["ADMIN", "PARENT", "PROSPECT", "STUDENT", "TUTOR"]);
    for (const roleItems of Object.values(DASHBOARD_NAVIGATION)) expect(roleItems.length).toBeGreaterThan(0);
  });

  it("uses KPIA admin areas without revenue-specific links", () => {
    expect(DASHBOARD_NAVIGATION.ADMIN.map((item) => item.label)).toEqual([
      "Overview", "Users", "Programmes", "Tutors", "Students", "Classes", "Registrations", "Settings", "Audit logs",
    ]);
    expect(DASHBOARD_NAVIGATION.ADMIN.some((item) => item.href.toLowerCase().includes("revenue"))).toBe(false);
  });
});
