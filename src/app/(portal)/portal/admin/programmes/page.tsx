import { BookOpen } from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { getAdminProgrammes } from "@/lib/dashboard/data";
import { ProgrammesManager } from "@/app/(portal)/portal/admin/programmes/programmes-manager";

export default function AdminProgrammesPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminProgrammesContent />
    </DashboardContentBoundary>
  );
}

async function AdminProgrammesContent() {
  const programmes = await getAdminProgrammes();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Programmes &amp; cohorts
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create, edit, activate, or remove academy subjects and seasonal
            tracks.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground">
          <BookOpen className="size-4 text-brand" aria-hidden="true" />
          {programmes.length} programmes
        </span>
      </div>

      <ProgrammesManager programmes={programmes} />
    </div>
  );
}
