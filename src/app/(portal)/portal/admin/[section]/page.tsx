import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export default function AdminPlaceholderPage({ params }: { params: Promise<{ section: string }> }) {
  return <DashboardContentBoundary><AdminPlaceholderContent params={params} /></DashboardContentBoundary>;
}

async function AdminPlaceholderContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  await requireVerifiedPortalAccess(["ADMIN"], section.replaceAll("-", " "));
  return <DashboardPlaceholder role="ADMIN" section={section} />;
}
