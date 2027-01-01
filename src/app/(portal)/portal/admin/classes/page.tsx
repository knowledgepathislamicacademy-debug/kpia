import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  History,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { getAdminClassesData } from "@/lib/dashboard/data";
import { formatSessionDateKey } from "@/lib/attendance/validation";

import {
  CreateClassForm,
  DeleteCohortButton,
  EditCohortPanel,
  ToggleClassStatusButton,
} from "./create-class-form";
import {
  PlacementQueueList,
  RemoveFromCohortButton,
} from "./placement-queue";
import {
  StudentTutorsControl,
  type StudentTutorAssignmentRow,
} from "./student-tutors-control";
import { AdminDailyMatrix } from "./daily-matrix";

export default function AdminClassesPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminClassesContent />
    </DashboardContentBoundary>
  );
}

async function getPendingPlacementsWithEmail() {
  await requireVerifiedPortalAccess(["ADMIN"], "Classes");
  return prisma.enrollment.findMany({
    where: { status: "PENDING_PLACEMENT" },
    orderBy: { createdAt: "asc" },
    take: 50,
    select: {
      id: true,
      levelNote: true,
      student: {
        select: {
          id: true,
          fullName: true,
          user: { select: { email: true } },
        },
      },
      programme: { select: { id: true, title: true } },
    },
  });
}

async function AdminClassesContent() {
  const [{ classes, programmes, approvedTutors }, pendingPlacements] =
    await Promise.all([
      getAdminClassesData(),
      getPendingPlacementsWithEmail(),
    ]);

  const activeCount = classes.filter((cls) => cls.isActive).length;
  const inactiveCount = classes.length - activeCount;

  const matrixClasses = classes.map((cls) => {
    const tutorMap = new Map<string, string>();
    tutorMap.set(cls.tutor.id, cls.tutor.fullName);
    for (const assignment of cls.tutorAssignments ?? []) {
      tutorMap.set(assignment.tutor.id, assignment.tutor.fullName);
    }

    return {
      id: cls.id,
      title: cls.title,
      programmeTitle: cls.programme.title,
      leadTutorId: cls.tutor.id,
      leadTutorName: cls.tutor.fullName,
      isActive: cls.isActive,
      scheduleNote: cls.scheduleNote,
      studentCount: cls._count?.enrollments ?? cls.enrollments.length,
      studentNames: cls.enrollments.map((enr) => enr.student.fullName),
      materialCount: cls._count?.materials ?? 0,
      tutorIds: Array.from(tutorMap.keys()),
      tutorNames: Array.from(tutorMap.values()),
      slots: (cls.scheduleSlots ?? []).map((slot) => ({
        id: slot.id,
        dayOfWeek: slot.dayOfWeek,
        startMinutes: slot.startMinutes,
        durationMinutes: slot.durationMinutes,
        topicLabel: slot.topicLabel,
      })),
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Classes &amp; cohorts
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor active and inactive classes per day, place learners in
            cohorts, add or remove multiple tutors per student, and track
            append-only handovers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/admin/submissions"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
            Submissions &amp; handovers
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground shadow-xs">
            <BookOpen className="size-4 text-brand" aria-hidden="true" />
            {classes.length} {classes.length === 1 ? "class" : "classes"}
          </span>
        </div>
      </div>

      {/* Compact status overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Total cohorts
          </p>
          <p className="mt-0.5 text-xl font-bold text-foreground">
            {classes.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Active
          </p>
          <p className="mt-0.5 text-xl font-bold text-brand">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Inactive
          </p>
          <p className="mt-0.5 text-xl font-bold text-muted-foreground">
            {inactiveCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Pending placement
          </p>
          <p className="mt-0.5 text-xl font-bold text-gold">
            {pendingPlacements.length}
          </p>
        </div>
      </div>

      {/* Daily active/inactive glance matrix */}
      <AdminDailyMatrix classes={matrixClasses} tutors={approvedTutors} />

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>Create a class / cohort</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <CreateClassForm
            programmes={programmes}
            approvedTutors={approvedTutors}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>
            Pending placement queue ({pendingPlacements.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <PlacementQueueList
            pendingEnrollments={pendingPlacements.map((p) => ({
              id: p.id,
              levelNote: p.levelNote,
              studentName: p.student.fullName,
              studentEmail: p.student.user.email,
              programmeTitle: p.programme.title,
            }))}
            activeClasses={classes
              .filter((cls) => cls.isActive)
              .map((cls) => ({
                id: cls.id,
                title: cls.title,
                programmeTitle: cls.programme.title,
                tutorName: cls.tutor.fullName,
              }))}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle>Existing cohorts ({classes.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {classes.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {classes.map((classGroup) => {
                const assignmentsByStudent = new Map<
                  string,
                  StudentTutorAssignmentRow[]
                >();
                for (const assignment of classGroup.tutorAssignments ?? []) {
                  const list =
                    assignmentsByStudent.get(assignment.studentId) ?? [];
                  list.push({
                    id: assignment.id,
                    tutorId: assignment.tutor.id,
                    tutorName: assignment.tutor.fullName,
                    subjectLabel: assignment.subjectLabel,
                  });
                  assignmentsByStudent.set(assignment.studentId, list);
                }

                const rosterTutorCount = new Set([
                  classGroup.tutor.id,
                  ...(classGroup.tutorAssignments ?? []).map(
                    (a) => a.tutor.id,
                  ),
                ]).size;

                return (
                  <li
                    key={classGroup.id}
                    id={`cohort-${classGroup.id}`}
                    className="flex scroll-mt-24 flex-col justify-between gap-4 rounded-2xl border border-border/80 bg-background/60 p-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-foreground">
                            {classGroup.title}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {classGroup.programme.title} ·{" "}
                            {classGroup.programme.category}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            classGroup.isActive
                              ? "bg-brand/15 text-brand"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {classGroup.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap
                            className="size-3.5 text-gold"
                            aria-hidden="true"
                          />
                          Lead: {classGroup.tutor.fullName} · {rosterTutorCount}{" "}
                          {rosterTutorCount === 1 ? "tutor" : "tutors"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users
                            className="size-3.5 text-brand"
                            aria-hidden="true"
                          />
                          {classGroup.enrollments.length} placed
                        </span>
                      </div>

                      {classGroup.scheduleNote ? (
                        <p className="text-xs text-muted-foreground">
                          Schedule: {classGroup.scheduleNote}
                        </p>
                      ) : null}

                      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3">
                        <p className="text-[11px] font-semibold text-foreground">
                          Placed students &amp; assigned tutors (
                          {classGroup.enrollments.length})
                        </p>
                        {classGroup.enrollments.length ? (
                          <ul className="space-y-2">
                            {classGroup.enrollments.map((enr) => (
                              <li
                                key={enr.id}
                                className="rounded-xl bg-muted/40 p-2.5 text-xs"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="truncate font-medium text-foreground">
                                      {enr.student.fullName}
                                    </p>
                                    <p className="truncate text-[11px] text-muted-foreground">
                                      {enr.student.user.email}
                                    </p>
                                  </div>
                                  <RemoveFromCohortButton
                                    enrollmentId={enr.id}
                                    studentName={enr.student.fullName}
                                  />
                                </div>

                                <StudentTutorsControl
                                  classGroupId={classGroup.id}
                                  studentId={enr.student.id}
                                  assignments={
                                    assignmentsByStudent.get(
                                      enr.student.id,
                                    ) ?? []
                                  }
                                  approvedTutors={approvedTutors}
                                />
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            No students placed in this cohort yet.
                          </p>
                        )}
                      </div>

                      <EditCohortPanel
                        classGroup={{
                          id: classGroup.id,
                          title: classGroup.title,
                          programmeId: classGroup.programme.id,
                          tutorId: classGroup.tutor.id,
                          scheduleNote: classGroup.scheduleNote,
                        }}
                        programmes={programmes}
                        approvedTutors={approvedTutors}
                      />

                      {classGroup.handovers.length ? (
                        <div className="space-y-1.5 rounded-xl border border-border/70 bg-card p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                              <History
                                className="size-3.5 text-gold"
                                aria-hidden="true"
                              />
                              Recent handovers
                            </p>
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                              Append-only
                            </span>
                          </div>
                          <ul className="space-y-2 text-[11px] text-muted-foreground">
                            {classGroup.handovers.map((handover) => (
                              <li
                                key={handover.id}
                                className="space-y-0.5 border-t border-border/60 pt-1.5 first:border-t-0 first:pt-0"
                              >
                                <p className="font-semibold text-foreground">
                                  {handover.milestone} ·{" "}
                                  {formatSessionDateKey(handover.createdAt)}
                                </p>
                                <p className="text-foreground">
                                  {handover.summary}
                                </p>
                                <p>
                                  Next steps: {handover.nextSteps} · Logged by{" "}
                                  {handover.tutor.fullName}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-3">
                      <DeleteCohortButton
                        classGroupId={classGroup.id}
                        title={classGroup.title}
                      />
                      <ToggleClassStatusButton
                        classGroupId={classGroup.id}
                        isActive={classGroup.isActive}
                        title={classGroup.title}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="No classes created yet"
              description="Use the form above to create your first cohort and assign an approved tutor."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
