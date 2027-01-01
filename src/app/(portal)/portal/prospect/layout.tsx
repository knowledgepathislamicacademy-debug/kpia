import type { ReactNode } from "react";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { requireAuthenticatedRole } from "@/lib/auth/session";

async function AuthorizedProspectDashboard({ children }: { children: ReactNode }) {
  const session = await requireAuthenticatedRole(["PROSPECT"]);
  return (
    <DashboardShell
      role="PROSPECT"
      user={{ fullName: session.profile.fullName, email: session.authEmail }}
      approvalStatus={session.profile.approvalStatus}
    >
      {children}
    </DashboardShell>
  );
}

export default function ProspectPortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AuthorizedProspectDashboard>{children}</AuthorizedProspectDashboard>
    </Suspense>
  );
}
