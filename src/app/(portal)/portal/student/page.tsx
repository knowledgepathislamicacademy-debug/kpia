import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
} from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardMetricCard } from "@/components/dashboard/dashboard-metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getStudentDashboardData } from "@/lib/dashboard/data";

export default function StudentDashboardPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <StudentDashboardContent />
    </DashboardContentBoundary>
  );
}

async function StudentDashboardContent() {
  const { enrollments } = await getStudentDashboardData();

  const activeEnrollments = enrollments.filter(
    (enrollment) => enrollment.status === "ACTIVE",
  );
  const awaitingEnrollments = enrollments.filter(
    (enrollment) => enrollment.status !== "ACTIVE",
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Learning workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Your learning overview
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Active cohort placements, programmes awaiting assignment, and your
            current tutors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/student/schedule"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <span>Schedule</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section
        aria-label="Learning summary"
        className="grid gap-4 sm:grid-cols-3"
      >
        <DashboardMetricCard
          label="Active placements"
          value={activeEnrollments.length}
          detail="Assigned to an active class cohort"
          icon={CalendarDays}
        />
        <DashboardMetricCard
          label="Awaiting placement"
          value={awaitingEnrollments.length}
          detail="Enrolled and pending cohort assignment"
          icon={Clock}
        />
        <DashboardMetricCard
          label="Total programmes"
          value={enrollments.length}
          detail="Across all current enrolments"
          icon={BookOpen}
        />
      </section>

      {enrollments.length ? (
        <div className="space-y-7">
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold">
                <CheckCircle2
                  className="size-5 text-brand"
                  aria-hidden="true"
                />
                <span>Active placements ({activeEnrollments.length})</span>
              </h2>
              <Link
                href="/portal/student/classes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                <span>My classes</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {activeEnrollments.length ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {activeEnrollments.map((enrollment) => (
                  <li key={enrollment.id}>
                    <Card className="h-full rounded-2xl border-border/80 shadow-sm">
                      <CardContent className="flex h-full flex-col justify-between p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {enrollment.programme.title}
                            </h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {enrollment.classGroup?.title ??
                                "Cohort assigned"}
                            </p>
                            {enrollment.levelNote ? (
                              <p className="mt-1 text-xs font-medium text-muted-foreground">
                                Level: {enrollment.levelNote}
                              </p>
                            ) : null}
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-semibold text-brand">
                            <CheckCircle2
                              className="size-3"
                              aria-hidden="true"
                            />
                            Active
                          </span>
                        </div>

                        {enrollment.classGroup ? (
                          <p className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
                            <ClipboardCheck
                              className="size-4 text-brand"
                              aria-hidden="true"
                            />
                            Tutor: {enrollment.classGroup.tutor.fullName}
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            ) : (
              <Card className="rounded-2xl border-dashed border-border/80 shadow-sm">
                <CardContent className="p-5 text-sm text-muted-foreground">
                  No active class placements yet. Once an administrator assigns a
                  cohort, it will appear here.
                </CardContent>
              </Card>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold">
              <Clock
                className="size-5 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <span>Awaiting placement ({awaitingEnrollments.length})</span>
            </h2>

            {awaitingEnrollments.length ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {awaitingEnrollments.map((enrollment) => (
                  <li key={enrollment.id}>
                    <Card className="h-full rounded-2xl border-amber-500/25 shadow-sm">
                      <CardContent className="flex h-full flex-col justify-between p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {enrollment.programme.title}
                            </h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {enrollment.classGroup?.title ??
                                "Class placement pending"}
                            </p>
                            {enrollment.levelNote ? (
                              <p className="mt-1 text-xs font-medium text-muted-foreground">
                                Level: {enrollment.levelNote}
                              </p>
                            ) : null}
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                            <Clock className="size-3" aria-hidden="true" />
                            {enrollment.status === "PENDING_PLACEMENT"
                              ? "Awaiting placement"
                              : enrollment.status.replaceAll("_", " ")}
                          </span>
                        </div>

                        <p className="mt-4 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                          Cohort and tutor details will be shown once placement
                          is completed.
                        </p>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            ) : (
              <Card className="rounded-2xl border-dashed border-border/80 shadow-sm">
                <CardContent className="p-5 text-sm text-muted-foreground">
                  No programmes are currently awaiting placement.
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      ) : (
        <EmptyState
          title="No programme enrolments yet"
          description="Your approved programme enrolments and placement information will appear here."
        />
      )}
    </div>
  );
}
