import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export default function TutorPlaceholderPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <DashboardContentBoundary>
      <TutorPlaceholderContent params={params} />
    </DashboardContentBoundary>
  );
}

async function TutorPlaceholderContent({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  await requireVerifiedPortalAccess(["TUTOR"], section.replaceAll("-", " "));
  return <DashboardPlaceholder role="TUTOR" section={section} />;
}
