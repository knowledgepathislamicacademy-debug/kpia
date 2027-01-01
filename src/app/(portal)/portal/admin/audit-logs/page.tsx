import { Download, History } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { getAdminAuditRecords } from "@/lib/dashboard/data";
import { AuditLogsList } from "@/app/(portal)/portal/admin/audit-logs/audit-logs-list";
import { ClearLogsButton } from "./clear-logs-button";

export default function AdminAuditLogsPage() {
  return (
    <DashboardContentBoundary cards={1}>
      <AdminAuditLogsContent />
    </DashboardContentBoundary>
  );
}

async function AdminAuditLogsContent() {
  const records = await getAdminAuditRecords();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Audit logs
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Authentication security events, programme updates, and administrator
            account changes.
          </p>
        </div>



        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/audit-logs/export"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="size-3.5 text-brand" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
          {/* <ClearLogsButton disabled={records.length === 0} /> */}
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
            <History className="size-4 text-brand" aria-hidden="true" />
            {records.length} {records.length === 1 ? "entry" : "entries"}
          </span>
        </div>
      </div>

      <Card className="overflow-hidden rounded-2xl border-border/80 shadow-sm">
        <CardContent className="p-0">
          <AuditLogsList records={records} />
        </CardContent>
      </Card>
    </div>
  );
}
