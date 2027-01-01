import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export default function StudentPlaceholderPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <DashboardContentBoundary>
      <StudentPlaceholderContent params={params} />
    </DashboardContentBoundary>
  );
}

async function StudentPlaceholderContent({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  await requireVerifiedPortalAccess(["STUDENT"], section.replaceAll("-", " "));
  return <DashboardPlaceholder role="STUDENT" section={section} />;
}
