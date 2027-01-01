import { CalendarClock, ClipboardCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getStudentAttendanceSummaryData } from "@/lib/dashboard/data";
import { formatSessionDateKey } from "@/lib/attendance/validation";
import { formatTimezoneLabel } from "@/lib/schedules/meeting-url";

export default function StudentAttendancePage() {
  return (
    <DashboardContentBoundary cards={2}>
      <StudentAttendanceContent />
    </DashboardContentBoundary>
  );
}

async function StudentAttendanceContent() {
  const { timezone, records } = await getStudentAttendanceSummaryData();
  const counts = records.reduce(
    (acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Learning workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Attendance summary
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Read-only session attendance recorded by your assigned tutors.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
          <CalendarClock className="size-4 text-brand" aria-hidden="true" />
          {formatTimezoneLabel(timezone)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["PRESENT", "LATE", "ABSENT", "EXCUSED"] as const).map((status) => (
          <Card
            key={status}
            className="rounded-2xl border-border/80 shadow-sm"
          >
            <CardContent className="p-4">
              <p className="text-[11px] font-semibold text-muted-foreground">
                {status}
              </p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {counts[status] ?? 0}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <ClipboardCheck className="size-4 text-brand" aria-hidden="true" />
            Recent sessions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {records.length ? (
            <ul className="divide-y divide-border/70 text-xs">
              {records.map((rec) => (
                <li
                  key={rec.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {rec.classGroup.title} ·{" "}
                      {formatSessionDateKey(rec.sessionDate)}
                    </p>
                    {rec.notes ? (
                      <p className="text-muted-foreground">{rec.notes}</p>
                    ) : null}
                  </div>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                    {rec.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No attendance records yet"
              description="Once your tutor marks sessions for your active cohorts, they will appear here."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
