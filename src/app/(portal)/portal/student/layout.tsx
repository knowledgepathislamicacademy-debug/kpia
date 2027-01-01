import type { ReactNode } from "react";
import { RoleDashboardLayout } from "@/components/dashboard/role-dashboard-layout";

export default async function StudentPortalLayout({ children }: { children: ReactNode }) {
  return <RoleDashboardLayout role="STUDENT">{children}</RoleDashboardLayout>;
}
