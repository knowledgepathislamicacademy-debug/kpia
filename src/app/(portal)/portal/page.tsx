import { redirect } from "next/navigation";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { requireAuthenticatedSession } from "@/lib/auth/session";
import { getRoleDashboardPath } from "@/lib/auth/role-policy";

export default function PortalIndexPage() {
  return <DashboardContentBoundary><PortalIndexContent /></DashboardContentBoundary>;
}

async function PortalIndexContent(): Promise<never> {
  const session = await requireAuthenticatedSession();
  redirect(getRoleDashboardPath(session.profile.role));
}
