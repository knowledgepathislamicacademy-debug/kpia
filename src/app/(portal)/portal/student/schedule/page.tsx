import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Clock,
  Download,
  ExternalLink,
  FolderOpen,
  GraduationCap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getStudentScheduleData } from "@/lib/dashboard/data";
import {
  formatDurationLabel,
  formatMinutesToWatLabel,
  formatTimezoneLabel,
} from "@/lib/schedules/meeting-url";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function StudentSchedulePage() {
  return (
    <DashboardContentBoundary cards={2}>
      <StudentScheduleContent />
    </DashboardContentBoundary>
  );
}

async function StudentScheduleContent() {
  const { timezone, enrollments } = await getStudentScheduleData();

  const activeSessions = enrollments.filter(
    (enr) => enr.status === "ACTIVE" && enr.classGroup,
  );
  const awaitingCount = enrollments.length - activeSessions.length;

  const totalWeeklySlots = activeSessions.reduce(
    (sum, enr) => sum + (enr.classGroup?.scheduleSlots.length ?? 0),
    0,
  );
  const totalMaterialsCount = activeSessions.reduce(
    (sum, enr) => sum + (enr.classGroup?.materials.length ?? 0),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Learning workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Class schedule
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Active cohort WAT slots, pre-schedule materials, and live meeting
            links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/student/classes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>My classes</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel(timezone)}
          </span>
        </div>
      </div>

      {/* Compact schedule summary */}
      {enrollments.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Active cohorts
            </p>
            <p className="mt-0.5 text-xl font-bold text-brand">
              {activeSessions.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Weekly slots
            </p>
            <p className="mt-0.5 text-xl font-bold text-foreground">
              {totalWeeklySlots}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Materials ready
            </p>
            <p className="mt-0.5 text-xl font-bold text-foreground">
              {totalMaterialsCount}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Awaiting placement
            </p>
            <p className="mt-0.5 text-xl font-bold text-gold">
              {awaitingCount}
            </p>
          </div>
        </div>
      ) : null}

      {awaitingCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-amber-800 dark:text-amber-200">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            {awaitingCount}{" "}
            {awaitingCount === 1 ? "programme is" : "programmes are"} still
            awaiting cohort placement and will appear on your timetable once
            assigned.
          </span>
          <Link
            href="/portal/student/classes"
            className="font-semibold text-brand hover:underline"
          >
            View classes
          </Link>
        </div>
      ) : null}

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="text-base">Active cohort timetable</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {activeSessions.length ? (
            <ul className="space-y-4">
              {activeSessions.map((enr) => {
                const classGroup = enr.classGroup!;
                const slots = classGroup.scheduleSlots ?? [];
                const materials = classGroup.materials ?? [];

                const totalSlotMinutes = slots.reduce(
                  (sum, slot) => sum + slot.durationMinutes,
                  0,
                );
                const durationLabel = formatDurationLabel(
                  totalSlotMinutes > 0
                    ? totalSlotMinutes
                    : classGroup.durationMinutes,
                );

                return (
                  <li
                    key={enr.id}
                    className="space-y-3.5 rounded-2xl border border-border/80 bg-background p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-foreground">
                            {classGroup.title}
                          </span>
                          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                            {enr.programme.title}
                          </span>
                          {durationLabel ? (
                            <span
                              title={
                                totalSlotMinutes > 0
                                  ? "Total scheduled slot time"
                                  : "Cohort default duration"
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-foreground"
                            >
                              <Clock
                                className="size-3 text-gold"
                                aria-hidden="true"
                              />
                              {durationLabel}
                            </span>
                          ) : null}
                        </div>

                        {classGroup.tutor ? (
                          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <GraduationCap
                              className="size-3.5 text-gold"
                              aria-hidden="true"
                            />
                            Tutor: {classGroup.tutor.fullName}
                          </p>
                        ) : null}
                      </div>

                      {classGroup.meetingUrl ? (
                        <a
                          href={classGroup.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
                        >
                          <span>Join session</span>
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
                          Meeting link pending
                        </span>
                      )}
                    </div>

                    {/* WAT day-anchored schedule slots */}
                    {slots.length ? (
                      <div className="flex flex-wrap gap-2">
                        {slots.map((slot) => (
                          <span
                            key={slot.id}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-muted/35 px-3 py-1.5 text-xs text-foreground"
                          >
                            <span className="font-mono text-[11px] font-semibold text-brand">
                              {slot.dayOfWeek}
                            </span>
                            <span className="font-medium">
                              {formatMinutesToWatLabel(slot.startMinutes)}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              ({slot.durationMinutes}m)
                            </span>
                            {slot.topicLabel ? (
                              <span className="text-[11px] text-muted-foreground">
                                · {slot.topicLabel}
                              </span>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        {classGroup.scheduleNote ??
                          "Schedule slots will appear once posted by your tutor."}
                      </p>
                    )}

                    {/* Pre-schedule materials */}
                    {materials.length ? (
                      <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/20 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                            <FolderOpen
                              className="size-3.5 text-gold"
                              aria-hidden="true"
                            />
                            Pre-schedule materials ({materials.length})
                          </p>
                          <Link
                            href="/portal/student/classes"
                            className="text-[11px] font-semibold text-brand hover:underline"
                          >
                            All materials
                          </Link>
                        </div>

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
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[10px] font-semibold text-foreground transition-colors hover:bg-muted"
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
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="No active timetable yet"
              description="Once you are placed into an active cohort, your class schedule and live session links will appear here."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
