import type { ReactNode } from "react";
import { Suspense } from "react";
import type { UserRole } from "@/generated/prisma/client";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { requireAuthenticatedRole } from "@/lib/auth/session";

import { getShellNotifications } from "@/lib/notifications/queries";

async function AuthorizedRoleDashboard({
  role,
  children,
}: {
  role: Exclude<UserRole, "PROSPECT">;
  children: ReactNode;
}) {
  const session = await requireAuthenticatedRole([role]);
  const notifications = await getShellNotifications(session.profile.id, role);

  return (
    <DashboardShell
      role={role}
      user={{
        id: session.profile.id,
        fullName: session.profile.fullName,
        email: session.authEmail,
        avatarPath: session.profile.avatarPath,
      }}
      approvalStatus={session.profile.approvalStatus}
      notifications={notifications}
    >
      {children}
    </DashboardShell>
  );
}


export function RoleDashboardLayout({
  role,
  children,
}: {
  role: Exclude<UserRole, "PROSPECT">;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AuthorizedRoleDashboard role={role}>{children}</AuthorizedRoleDashboard>
    </Suspense>
  );
}
