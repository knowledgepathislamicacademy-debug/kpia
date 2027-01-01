import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export default function ParentPlaceholderPage({ params }: { params: Promise<{ section: string }> }) {
  return <DashboardContentBoundary><ParentPlaceholderContent params={params} /></DashboardContentBoundary>;
}

async function ParentPlaceholderContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  await requireVerifiedPortalAccess(["PARENT"], section.replaceAll("-", " "));
  return <DashboardPlaceholder role="PARENT" section={section} />;
}
