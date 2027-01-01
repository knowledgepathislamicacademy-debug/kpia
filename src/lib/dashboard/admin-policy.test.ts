import { describe, expect, it } from "vitest";
import { canChangeAdminAccess } from "@/validations/admin-users";

describe("admin account access policy", () => {
  const base = {
    actorProfileId: "actor-profile",
    targetProfileId: "target-profile",
    targetIsActiveAdmin: true,
    targetWillRemainActiveAdmin: false,
    activeAdminCount: 1,
  };

  it("prevents an administrator changing their own role or access", () => {
    expect(canChangeAdminAccess({ ...base, targetProfileId: base.actorProfileId })).toBe(false);
  });

  it("preserves the last verified, approved and active administrator", () => {
    expect(canChangeAdminAccess(base)).toBe(false);
  });

  it("allows changing one administrator when another active administrator remains", () => {
    expect(canChangeAdminAccess({ ...base, activeAdminCount: 2 })).toBe(true);
  });

  it("allows changes that do not remove existing administrator access", () => {
    expect(canChangeAdminAccess({ ...base, targetWillRemainActiveAdmin: true })).toBe(true);
  });

  it("allows administration of non-administrator accounts", () => {
    expect(canChangeAdminAccess({ ...base, targetIsActiveAdmin: false })).toBe(true);
  });
});
