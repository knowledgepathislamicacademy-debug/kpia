import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { DashboardMetricCard } from "@/components/dashboard/dashboard-metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getParentDashboardData } from "@/lib/dashboard/data";

export default function ParentDashboardPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <ParentDashboardContent />
    </DashboardContentBoundary>
  );
}

async function ParentDashboardContent() {
  const { children } = await getParentDashboardData();

  const totalEnrolments = children.reduce(
    (sum, child) => sum + child.enrollments.length,
    0,
  );
  const activeCount = children.reduce(
    (sum, child) =>
      sum + child.enrollments.filter((e) => e.status === "ACTIVE").length,
    0,
  );
  const awaitingCount = totalEnrolments - activeCount;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">
            Family learning workspace
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Your family overview
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Learners linked to your parent profile, active cohort placements,
            and programmes awaiting placement.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/parent/programmes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <span>Browse programmes</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <section
        aria-label="Family summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <DashboardMetricCard
          label="Linked learners"
          value={children.length}
          detail="Student profiles linked to your account"
          icon={Users}
        />
        <DashboardMetricCard
          label="Active placements"
          value={activeCount}
          detail="Currently placed in a cohort"
          icon={CheckCircle2}
        />
        <DashboardMetricCard
          label="Awaiting placement"
          value={awaitingCount}
          detail="Enrolled and pending cohort assignment"
          icon={Clock}
        />
        <DashboardMetricCard
          label="Total enrolments"
          value={totalEnrolments}
          detail="Across all linked learners"
          icon={BookOpen}
        />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">My children</h2>
          <Link
            href="/portal/parent/children"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            <span>View full child details</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {children.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {children.map((child) => {
              const activeEnrollments = child.enrollments.filter(
                (e) => e.status === "ACTIVE",
              );
              const awaitingEnrollments = child.enrollments.filter(
                (e) => e.status !== "ACTIVE",
              );

              return (
                <li key={child.id}>
                  <Card className="h-full rounded-2xl border-border/80 shadow-sm">
                    <CardContent className="flex h-full flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                            <GraduationCap
                              className="size-5"
                              aria-hidden="true"
                            />
                          </span>
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {child.fullName}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {activeEnrollments.length} active ·{" "}
                              {awaitingEnrollments.length} awaiting placement
                            </p>
                          </div>
                        </div>

                        <Link
                          href="/portal/parent/children"
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground hover:bg-muted"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        </Link>
                      </div>

                      {child.enrollments.length > 0 ? (
                        <div className="mt-4 space-y-4 border-t border-border/70 pt-4">
                          {activeEnrollments.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                                Active placements
                              </p>
                              <ul className="space-y-1.5">
                                {activeEnrollments.map((enrollment) => (
                                  <li
                                    key={enrollment.id}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-brand/5 px-3 py-2 text-sm ring-1 ring-brand/15"
                                  >
                                    <span className="font-medium text-foreground">
                                      {enrollment.programme.title}
                                    </span>
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                                      <CheckCircle2
                                        className="size-3"
                                        aria-hidden="true"
                                      />
                                      Active
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          {awaitingEnrollments.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                                Awaiting placement
                              </p>
                              <ul className="space-y-1.5">
                                {awaitingEnrollments.map((enrollment) => (
                                  <li
                                    key={enrollment.id}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-amber-500/5 px-3 py-2 text-sm ring-1 ring-amber-500/20"
                                  >
                                    <span className="font-medium text-foreground">
                                      {enrollment.programme.title}
                                    </span>
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                      <Clock
                                        className="size-3"
                                        aria-hidden="true"
                                      />
                                      Awaiting
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <p className="mt-4 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                          No programme enrolments yet for this learner.
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            title="No learner profiles linked yet"
            description="Once the academy links a learner profile to your parent account, you will see it here."
          />
        )}
      </section>
    </div>
  );
}
