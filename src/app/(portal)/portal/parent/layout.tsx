import type { ReactNode } from "react";
import { RoleDashboardLayout } from "@/components/dashboard/role-dashboard-layout";

export default async function ParentPortalLayout({ children }: { children: ReactNode }) {
  return <RoleDashboardLayout role="PARENT">{children}</RoleDashboardLayout>;
}
