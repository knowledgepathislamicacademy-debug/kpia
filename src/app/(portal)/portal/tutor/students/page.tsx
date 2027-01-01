import Link from "next/link";
import { Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import { getTutorScheduleData } from "@/lib/dashboard/data";

export default function TutorStudentsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <TutorStudentsContent />
    </DashboardContentBoundary>
  );
}

async function TutorStudentsContent() {
  const { approvalStatus, classes } = await getTutorScheduleData();

  const groupedStudents = new Map<
    string,
    {
      key: string;
      profileId: string;
      fullName: string;
      email: string;
      avatarPath: string | null;
      cohorts: Array<{
        enrollmentId: string;
        classTitle: string;
        programmeTitle: string;
        levelNote: string | null;
      }>;
    }
  >();

  for (const classGroup of classes) {
    for (const enr of classGroup.enrollments) {
      const normalizedEmail = enr.student.user.email.trim().toLowerCase();
      const key = normalizedEmail || `id:${enr.student.id}`;
      const existing = groupedStudents.get(key);

      const cohortEntry = {
        enrollmentId: enr.id,
        classTitle: classGroup.title,
        programmeTitle: classGroup.programme.title,
        levelNote: enr.levelNote,
      };

      if (existing) {
        existing.cohorts.push(cohortEntry);
      } else {
        groupedStudents.set(key, {
          key,
          profileId: enr.student.id,
          fullName: enr.student.fullName,
          email: enr.student.user.email,
          avatarPath: enr.student.avatarPath,
          cohorts: [cohortEntry],
        });
      }
    }
  }

  const learners = Array.from(groupedStudents.values()).sort((a, b) =>
    a.fullName.localeCompare(b.fullName),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Teaching workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Students
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Unique learners across your assigned cohorts, grouped by account.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
          <Users className="size-4 text-brand" aria-hidden="true" />
          {learners.length} {learners.length === 1 ? "learner" : "learners"}
        </span>
      </div>

      {approvalStatus !== "APPROVED" ? (
        <EmptyState
          title="Tutor approval pending"
          description="Assigned students will appear once your tutor profile is approved."
        />
      ) : learners.length ? (
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="divide-y divide-border/70 p-0">
            {learners.map((learner) => (
              <div
                key={learner.key}
                className="flex flex-col gap-3 px-5 py-4 text-xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <UserAvatar
                    profileId={learner.profileId}
                    fullName={learner.fullName}
                    avatarPath={learner.avatarPath}
                    size="sm"
                    className="mt-0.5"
                  />
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {learner.fullName}
                      </p>
                      <p className="text-muted-foreground">{learner.email}</p>
                    </div>
                    <ul className="flex flex-wrap gap-1.5">
                      {learner.cohorts.map((cohort) => (
                        <li
                          key={cohort.enrollmentId}
                          className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-2.5 py-1 text-[11px] text-foreground"
                        >
                          <span className="font-medium">
                            {cohort.classTitle}
                          </span>
                          <span className="text-muted-foreground">
                            ({cohort.programmeTitle})
                          </span>
                          {cohort.levelNote ? (
                            <span className="rounded-full bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground ring-1 ring-border/70">
                              {cohort.levelNote}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href="/portal/tutor/attendance"
                  className="shrink-0 self-start rounded-lg bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand hover:bg-brand/15"
                >
                  Attendance
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No active students yet"
          description="Learners placed into your cohorts will appear here."
        />
      )}
    </div>
  );
}
