import type { AccountApprovalStatus, UserRole } from "@/generated/prisma/client";

export function hasRequiredRole(
  actualRole: UserRole,
  allowedRoles: readonly UserRole[],
): boolean {
  return allowedRoles.includes(actualRole);
}

const roleDashboardPaths: Record<UserRole, string> = {
  ADMIN: "/portal/admin",
  TUTOR: "/portal/tutor",
  PARENT: "/portal/parent",
  STUDENT: "/portal/student",
  PROSPECT: "/portal/prospect",
};

export function getRoleDashboardPath(role: UserRole) {
  return roleDashboardPaths[role];
}

export function canAccessDashboardDestination(
  approvalStatus: AccountApprovalStatus,
  destination: string,
  overviewDestination: string,
) {
  return approvalStatus === "APPROVED" || destination === overviewDestination;
}
