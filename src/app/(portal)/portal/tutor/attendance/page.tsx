import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldAlert,
  UserX,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getTutorAttendanceData } from "@/lib/dashboard/data";
import { formatTimezoneLabel } from "@/lib/schedules/meeting-url";
import { formatSessionDateKey } from "@/lib/attendance/validation";
import { TutorAttendanceRowForm } from "../attendance-form";

const WAT_DATE_KEY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function getWatTodayKey(): string {
  return WAT_DATE_KEY_FORMATTER.format(new Date());
}

export default function TutorAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  return (
    <DashboardContentBoundary cards={2}>
      <TutorAttendanceContent searchParams={searchParams} />
    </DashboardContentBoundary>
  );
}

async function TutorAttendanceContent({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  await connection();
  const resolvedQuery = await searchParams;
  const requestedDate = resolvedQuery.date?.trim();
  const watToday = getWatTodayKey();
  const sessionDate =
    requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)
      ? requestedDate
      : watToday;

  const { approvalStatus, timezone, classes } = await getTutorAttendanceData();
  const isApproved = approvalStatus === "APPROVED";

  let presentCount = 0;
  let lateCount = 0;
  let awayCount = 0;
  let unmarkedCount = 0;

  if (isApproved) {
    for (const classGroup of classes) {
      const byStudent = new Map(
        classGroup.attendance
          .filter(
            (rec) => formatSessionDateKey(rec.sessionDate) === sessionDate,
          )
          .map((rec) => [rec.studentId, rec.status]),
      );

      for (const { student } of classGroup.enrollments) {
        const status = byStudent.get(student.id);
        if (status === "PRESENT") presentCount += 1;
        else if (status === "LATE") lateCount += 1;
        else if (status === "ABSENT" || status === "EXCUSED") awayCount += 1;
        else unmarkedCount += 1;
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Teaching workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Attendance
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Record one attendance status per learner for each Africa/Lagos (WAT)
            session date.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/portal/tutor/classes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>My classes</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>

          <form
            method="get"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs shadow-xs"
          >
            <ClipboardCheck className="size-4 text-brand" aria-hidden="true" />
            <label htmlFor="session-date" className="text-muted-foreground">
              Session
            </label>
            <input
              key={sessionDate}
              id="session-date"
              name="date"
              type="date"
              defaultValue={sessionDate}
              className="bg-transparent font-medium text-foreground focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-brand/15 px-2.5 py-0.5 font-semibold text-brand transition-colors hover:bg-brand/25"
            >
              Load
            </button>
            {sessionDate !== watToday ? (
              <Link
                href="/portal/tutor/attendance"
                className="rounded-full px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Today
              </Link>
            ) : null}
          </form>

          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel(timezone)}
          </span>
        </div>
      </div>

      {!isApproved ? (
        <Card className="rounded-2xl border-border/80 bg-accent/40 shadow-sm">
          <CardContent className="flex items-start gap-3.5 p-5 sm:p-6">
            {approvalStatus === "REJECTED" ? (
              <ShieldAlert
                className="mt-0.5 size-5 shrink-0 text-destructive"
                aria-hidden="true"
              />
            ) : (
              <Clock
                className="mt-0.5 size-5 shrink-0 text-gold"
                aria-hidden="true"
              />
            )}
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-foreground">
                {approvalStatus === "REJECTED"
                  ? "Tutor application not approved"
                  : "Tutor approval pending"}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Attendance marking unlocks once your tutor profile is approved.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : classes.length ? (
        <>
          {/* Roll-call summary for selected WAT session date */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Unmarked
              </p>
              <p className="mt-0.5 text-xl font-bold text-amber-700 dark:text-amber-300">
                {unmarkedCount}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {classes.map((classGroup) => {
              const attendanceByStudent = new Map(
                classGroup.attendance
                  .filter(
                    (rec) =>
                      formatSessionDateKey(rec.sessionDate) === sessionDate,
                  )
                  .map((rec) => [rec.studentId, rec]),
              );
              const totalStudents = classGroup.enrollments.length;
              const markedStudents = classGroup.enrollments.filter(
                ({ student }) => attendanceByStudent.has(student.id),
              ).length;

              return (
                <Card
                  key={classGroup.id}
                  className="rounded-2xl border-border/80 shadow-sm"
                >
                  <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-4 sm:px-6">
                    <CardTitle className="text-base">
                      {classGroup.title}{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        · {classGroup.programme.title}
                      </span>
                    </CardTitle>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                      {markedStudents}/{totalStudents} marked · {sessionDate}
                    </span>
                  </CardHeader>
                  <CardContent className="space-y-2.5 p-5 sm:p-6">
                    {totalStudents ? (
                      classGroup.enrollments.map(({ student }) => {
                        const existing = attendanceByStudent.get(student.id);
                        return (
                          <TutorAttendanceRowForm
                            key={`${student.id}-${sessionDate}`}
                            classGroupId={classGroup.id}
                            studentId={student.id}
                            studentName={student.fullName}
                            sessionDate={sessionDate}
                            currentStatus={existing?.status}
                            currentNotes={existing?.notes}
                          />
                        );
                      })
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No active enrolled learners in this cohort yet.
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <EmptyState
          title="No active classes assigned"
          description="Assigned cohorts will appear here once approved by administration."
        />
      )}
    </div>
  );
}
