import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldCheck,
  UserX,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getAdminAttendanceData } from "@/lib/dashboard/data";
import { formatSessionDateKey } from "@/lib/attendance/validation";
import { formatTimezoneLabel } from "@/lib/schedules/meeting-url";
import { AdminAttendanceCorrectionRow } from "./correction-row";

export default function AdminAttendancePage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminAttendanceContent />
    </DashboardContentBoundary>
  );
}

async function AdminAttendanceContent() {
  const { records } = await getAdminAttendanceData();

  let presentCount = 0;
  let lateCount = 0;
  let awayCount = 0;

  for (const rec of records) {
    if (rec.status === "PRESENT") presentCount += 1;
    else if (rec.status === "LATE") lateCount += 1;
    else if (rec.status === "ABSENT" || rec.status === "EXCUSED")
      awayCount += 1;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Attendance log &amp; review
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Audited per-session attendance across active cohorts. Corrections
            require a reason and write to the audit log.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/admin/audit-logs"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Audit logs</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel("Africa/Lagos")}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <ClipboardCheck className="size-4 text-brand" aria-hidden="true" />
            {records.length} {records.length === 1 ? "record" : "records"}
          </span>
        </div>
      </div>

      {records.length ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <ClipboardCheck
                  className="size-3.5 text-brand"
                  aria-hidden="true"
                />
                Total entries
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {records.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <CheckCircle2
                  className="size-3.5 text-brand"
                  aria-hidden="true"
                />
                Present
              </p>
              <p className="mt-0.5 text-xl font-bold text-brand">
                {presentCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Clock className="size-3.5 text-gold" aria-hidden="true" />
                Late
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {lateCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <UserX
                  className="size-3.5 text-destructive"
                  aria-hidden="true"
                />
                Absent / Excused
              </p>
              <p className="mt-0.5 text-xl font-bold text-destructive">
                {awayCount}
              </p>
            </div>
          </div>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-4 sm:px-6">
              <CardTitle className="text-base">
                Recent attendance entries
              </CardTitle>
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                <ShieldCheck className="size-3 text-brand" aria-hidden="true" />
                Audit-logged corrections
              </span>
            </CardHeader>
            <CardContent className="divide-y divide-border/70 p-0">
              {records.map((rec) => {
                const dateKey = formatSessionDateKey(rec.sessionDate);
                return (
                  <div
                    key={`${rec.id}-${dateKey}`}
                    className="space-y-2 p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {rec.classGroup.title}
                      </span>
                      <span className="font-mono">{dateKey} · WAT</span>
                    </div>
                    <AdminAttendanceCorrectionRow
                      classGroupId={rec.classGroupId}
                      studentId={rec.studentId}
                      studentName={rec.student.fullName}
                      sessionDate={dateKey}
                      currentStatus={rec.status}
                      currentNotes={rec.notes}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-5 sm:p-6">
            <EmptyState
              title="No attendance records yet"
              description="Attendance marked by tutors on assigned cohorts will appear here."
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
