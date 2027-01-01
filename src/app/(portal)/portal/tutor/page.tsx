import { BookOpen, Clock, GraduationCap, ShieldAlert, Users } from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardMetricCard } from "@/components/dashboard/dashboard-metric-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getTutorDashboardData } from "@/lib/dashboard/data";

export default function TutorDashboardPage() {
  return (
    <DashboardContentBoundary>
      <TutorDashboardContent />
    </DashboardContentBoundary>
  );
}

async function TutorDashboardContent() {
  const { approvalStatus, classes } = await getTutorDashboardData();
  const isApproved = approvalStatus === "APPROVED";
  const studentCount = classes.reduce(
    (total, classGroup) => total + classGroup._count.enrollments,
    0,
  );

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-gold">Teaching workspace</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Your teaching overview
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your currently assigned classes and enrolled learners.
        </p>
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
                {approvalStatus === "REJECTED"
                  ? "Your tutor profile is currently not approved for cohort assignment. Contact academy administration for review."
                  : "Your email is verified, and admissions is reviewing your tutor profile. Cohort assignments unlock automatically once approved."}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <section aria-label="Teaching summary" className="grid gap-4 sm:grid-cols-2">
        <DashboardMetricCard
          label="Active classes"
          value={classes.length}
          detail="Classes assigned to your tutor profile"
          icon={BookOpen}
        />
        <DashboardMetricCard
          label="Enrolled learners"
          value={studentCount}
          detail="Enrollments within your active classes"
          icon={GraduationCap}
        />
      </section>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>My classes</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {classes.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {classes.map((classGroup) => (
                <li
                  key={classGroup.id}
                  className="rounded-xl border border-border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{classGroup.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {classGroup.programme.title}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand">
                      <Users className="size-3.5" aria-hidden="true" />
                      {classGroup._count.enrollments}
                    </span>
                  </div>
                  {classGroup.scheduleNote && (
                    <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
                      {classGroup.scheduleNote}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No active classes assigned"
              description={
                isApproved
                  ? "When the academy assigns classes to your tutor profile, they will appear here."
                  : "Class assignments will appear after your tutor profile is approved."
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
