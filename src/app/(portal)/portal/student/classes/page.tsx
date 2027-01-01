import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FolderOpen,
  GraduationCap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getStudentScheduleData } from "@/lib/dashboard/data";
import {
  formatDurationLabel,
  formatMinutesToWatLabel,
} from "@/lib/schedules/meeting-url";

interface StudentSlotPreview {
  id: string;
  dayOfWeek: string;
  startMinutes: number;
  durationMinutes: number;
  topicLabel?: string | null;
}

interface StudentMaterialPreview {
  id: string;
  title: string;
  sizeBytes: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function StudentClassesPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <StudentClassesContent />
    </DashboardContentBoundary>
  );
}

async function StudentClassesContent() {
  const { enrollments } = await getStudentScheduleData();

  const activeEnrollments = enrollments.filter((e) => e.status === "ACTIVE");
  const awaitingEnrollments = enrollments.filter((e) => e.status !== "ACTIVE");

  const totalMaterialsCount = activeEnrollments.reduce((sum, enr) => {
    const classGroup = enr.classGroup as
      | { materials?: StudentMaterialPreview[] }
      | null
      | undefined;
    return sum + (classGroup?.materials?.length ?? 0);
  }, 0);

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Learning workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My classes
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your enrolled programmes, WAT class slots, learning materials, and
            assigned tutors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/student/schedule"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>View timetable</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            Africa/Lagos (WAT)
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <BookOpen className="size-4 text-brand" aria-hidden="true" />
            {enrollments.length}{" "}
            {enrollments.length === 1 ? "programme" : "programmes"}
          </span>
        </div>
      </div>

      {enrollments.length ? (
        <div className="space-y-7">
          {/* Compact learner overview */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Enrolled
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {enrollments.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Active cohorts
              </p>
              <p className="mt-0.5 text-xl font-bold text-brand">
                {activeEnrollments.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Pending placement
              </p>
              <p className="mt-0.5 text-xl font-bold text-gold">
                {awaitingEnrollments.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Materials
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {totalMaterialsCount}
              </p>
            </div>
          </div>

          <section className="space-y-4">
            <h3 className="inline-flex items-center gap-2 text-base font-bold">
              <CheckCircle2 className="size-4 text-brand" aria-hidden="true" />
              Active cohorts ({activeEnrollments.length})
            </h3>

            {activeEnrollments.length ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {activeEnrollments.map((enr) => {
                  const classGroup = enr.classGroup as
                    | {
                        title?: string;
                        meetingUrl?: string | null;
                        scheduleNote?: string | null;
                        durationMinutes?: number | null;
                        tutor?: { fullName: string } | null;
                        scheduleSlots?: StudentSlotPreview[];
                        materials?: StudentMaterialPreview[];
                      }
                    | null
                    | undefined;

                  const slots = classGroup?.scheduleSlots ?? [];
                  const materials = classGroup?.materials ?? [];
                  const totalSlotMinutes = slots.reduce(
                    (sum, slot) => sum + slot.durationMinutes,
                    0,
                  );
                  const durationLabel = formatDurationLabel(
                    totalSlotMinutes > 0
                      ? totalSlotMinutes
                      : (classGroup?.durationMinutes ?? null),
                  );

                  return (
                    <li key={enr.id}>
                      <Card className="flex h-full flex-col rounded-2xl border-border/80 shadow-sm">
                        <CardContent className="flex h-full flex-col justify-between gap-4 p-5">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h4 className="text-sm font-bold text-foreground">
                                  {classGroup?.title ?? enr.programme.title}
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  {enr.programme.title} ·{" "}
                                  {enr.programme.category}
                                </p>
                              </div>
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                                <CheckCircle2
                                  className="size-3"
                                  aria-hidden="true"
                                />
                                Active
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              {classGroup?.tutor ? (
                                <span className="inline-flex items-center gap-1.5">
                                  <GraduationCap
                                    className="size-3.5 text-gold"
                                    aria-hidden="true"
                                  />
                                  Tutor: {classGroup.tutor.fullName}
                                </span>
                              ) : null}
                              {durationLabel ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                                  <Clock
                                    className="size-3 text-gold"
                                    aria-hidden="true"
                                  />
                                  {durationLabel}
                                </span>
                              ) : null}
                            </div>

                            {enr.levelNote ? (
                              <p className="text-xs text-muted-foreground">
                                Level:{" "}
                                <span className="font-medium text-foreground">
                                  {enr.levelNote}
                                </span>
                              </p>
                            ) : null}

                            {slots.length ? (
                              <div className="flex flex-wrap gap-1.5">
                                {slots.map((slot) => (
                                  <span
                                    key={slot.id}
                                    className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1 text-[11px] text-foreground"
                                  >
                                    <span className="font-mono font-semibold text-brand">
                                      {slot.dayOfWeek}
                                    </span>
                                    <span>
                                      {formatMinutesToWatLabel(
                                        slot.startMinutes,
                                      )}
                                    </span>
                                    <span className="text-muted-foreground">
                                      ({slot.durationMinutes}m)
                                    </span>
                                  </span>
                                ))}
                              </div>
                            ) : classGroup?.scheduleNote ? (
                              <p className="text-xs text-muted-foreground">
                                Schedule: {classGroup.scheduleNote}
                              </p>
                            ) : null}

                            {materials.length ? (
                              <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/20 p-3">
                                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                                  <FolderOpen
                                    className="size-3.5 text-gold"
                                    aria-hidden="true"
                                  />
                                  Learning materials ({materials.length})
                                </p>
                                <ul className="divide-y divide-border/60 text-xs">
                                  {materials.slice(0, 3).map((material) => (
                                    <li
                                      key={material.id}
                                      className="flex items-center justify-between gap-2 py-1.5 first:pt-0 last:pb-0"
                                    >
                                      <div className="min-w-0">
                                        <p className="truncate font-medium text-foreground">
                                          {material.title}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                          {formatBytes(material.sizeBytes)}
                                        </p>
                                      </div>
                                      <a
                                        href={`/api/materials/${material.id}/download`}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-[10px] font-semibold text-foreground hover:bg-muted"
                                      >
                                        <Download
                                          className="size-3"
                                          aria-hidden="true"
                                        />
                                        Download
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                            <Link
                              href="/portal/student/assignments"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                            >
                              <span>Assignments</span>
                              <ArrowUpRight
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            </Link>

                            {classGroup?.meetingUrl ? (
                              <a
                                href={classGroup.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-brand-foreground hover:bg-brand/90"
                              >
                                Join class
                                <ExternalLink
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">
                                Link pending
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <Card className="rounded-2xl border-dashed border-border/80 shadow-sm">
                <CardContent className="p-5 text-sm text-muted-foreground">
                  No active cohorts yet. Once an administrator assigns a cohort,
                  it will appear here.
                </CardContent>
              </Card>
            )}
          </section>

          {awaitingEnrollments.length > 0 ? (
            <section className="space-y-4">
              <h3 className="inline-flex items-center gap-2 text-base font-bold">
                <Clock
                  className="size-4 text-amber-600 dark:text-amber-400"
                  aria-hidden="true"
                />
                Awaiting placement ({awaitingEnrollments.length})
              </h3>

              <ul className="grid gap-4 md:grid-cols-2">
                {awaitingEnrollments.map((enr) => (
                  <li key={enr.id}>
                    <Card className="h-full rounded-2xl border-amber-500/25 shadow-sm">
                      <CardContent className="space-y-2 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-foreground">
                              {enr.programme.title}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {enr.programme.category}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                            <Clock className="size-3" aria-hidden="true" />
                            Pending placement
                          </span>
                        </div>
                        {enr.levelNote ? (
                          <p className="text-xs text-muted-foreground">
                            Level: {enr.levelNote}
                          </p>
                        ) : null}
                        <p className="border-t border-border/70 pt-3 text-xs text-muted-foreground">
                          Your tutor and cohort details will appear here once
                          placement is completed.
                        </p>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : (
        <EmptyState
          title="No enrolled classes yet"
          description="Once your programme registration is approved and placed into a cohort, your classes will appear here."
        />
      )}
    </div>
  );
}
