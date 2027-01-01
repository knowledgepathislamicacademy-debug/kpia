import type { ReactNode } from "react";
import { RoleDashboardLayout } from "@/components/dashboard/role-dashboard-layout";

export default async function AdminPortalLayout({ children }: { children: ReactNode }) {
  return <RoleDashboardLayout role="ADMIN">{children}</RoleDashboardLayout>;
}
