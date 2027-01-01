import type { ReactNode } from "react";
import { RoleDashboardLayout } from "@/components/dashboard/role-dashboard-layout";

export default async function TutorPortalLayout({ children }: { children: ReactNode }) {
  return <RoleDashboardLayout role="TUTOR">{children}</RoleDashboardLayout>;
}
