import { redirect } from "next/navigation";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { requireAuthenticatedSession } from "@/lib/auth/session";
import { getRoleDashboardPath } from "@/lib/auth/role-policy";

export default function PendingApprovalPage() {
  return <DashboardContentBoundary><PendingApprovalRedirect /></DashboardContentBoundary>;
}

async function PendingApprovalRedirect(): Promise<never> {
  const session = await requireAuthenticatedSession();
  redirect(getRoleDashboardPath(session.profile.role));
}
