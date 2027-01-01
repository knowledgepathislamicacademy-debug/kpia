import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export default function ProspectPlaceholderPage({ params }: { params: Promise<{ section: string }> }) {
  return <DashboardContentBoundary><ProspectPlaceholderContent params={params} /></DashboardContentBoundary>;
}

async function ProspectPlaceholderContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  await requireVerifiedPortalAccess(["PROSPECT"], section.replaceAll("-", " "));
  return <DashboardPlaceholder role="PROSPECT" section={section} />;
}
