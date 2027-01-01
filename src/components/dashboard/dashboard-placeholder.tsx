import { notFound } from "next/navigation";
import type { UserRole } from "@/generated/prisma/client";
import { DASHBOARD_NAVIGATION } from "@/config/dashboard-navigation";
import { EmptyState } from "@/components/dashboard/empty-state";

export function DashboardPlaceholder({ role, section }: { role: UserRole; section: string }) {
  const item = DASHBOARD_NAVIGATION[role].find((entry) => entry.href.endsWith(`/${section}`));
  if (!item) notFound();
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-gold">KPIA workspace</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">{item.label}</h2>
      </div>
      <EmptyState
        title={`${item.label} tools are planned for a later phase`}
        description="This section is reserved for its approved academy workflow. It will show real, permission-scoped records when that module is implemented."
      />
    </div>
  );
}
