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
import { getParentScheduleData } from "@/lib/dashboard/data";
import {
  formatDurationLabel,
  formatMinutesToWatLabel,
  formatTimezoneLabel,
} from "@/lib/schedules/meeting-url";

const DAY_ORDER = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function ParentSchedulePage() {
  return (
    <DashboardContentBoundary cards={2}>
      <ParentScheduleContent />
    </DashboardContentBoundary>
  );
}

async function ParentScheduleContent() {
  const { timezone, scheduledSessions, awaitingCount } =
    await getParentScheduleData();

  const totalSlots = scheduledSessions.reduce(
    (sum, s) => sum + s.scheduleSlots.length,
    0,
  );
  const totalMaterials = scheduledSessions.reduce(
    (sum, s) => sum + s.materials.length,
    0,
  );

  const activeDays = DAY_ORDER.filter((day) =>
    scheduledSessions.some((s) =>
      s.scheduleSlots.some((slot) => slot.dayOfWeek === day),
    ),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Family workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Family schedule
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Consolidated WAT class slots, pre-schedule materials, and live
            meeting links across all linked children.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/parent/children"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>My children</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel(timezone || "Africa/Lagos")}
          </span>
        </div>
      </div>

      {scheduledSessions.length > 0 || awaitingCount > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Active cohorts
            </p>
            <p className="mt-0.5 text-xl font-bold text-brand">
              {scheduledSessions.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Weekly slots
            </p>
            <p className="mt-0.5 text-xl font-bold text-foreground">
              {totalSlots}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Materials ready
            </p>
            <p className="mt-0.5 text-xl font-bold text-foreground">
              {totalMaterials}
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
            {awaitingCount === 1 ? "enrolment is" : "enrolments are"} still
            awaiting cohort placement and will appear here once assigned.
          </span>
          <Link
            href="/portal/parent/children"
            className="font-semibold text-brand hover:underline"
          >
            Manage children
          </Link>
        </div>
      ) : null}

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="text-base">Active cohort timetable</CardTitle>
          {activeDays.length ? (
            <div className="flex flex-wrap gap-1">
              {activeDays.map((day) => (
                <span
                  key={day}
                  className="rounded-md bg-brand/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand"
                >
                  {day}
                </span>
              ))}
            </div>
          ) : null}
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          {scheduledSessions.length ? (
            <ul className="space-y-3.5">
              {scheduledSessions.map((session) => {
                const totalSlotMinutes = session.scheduleSlots.reduce(
                  (sum, slot) => sum + slot.durationMinutes,
                  0,
                );
                const durationLabel = formatDurationLabel(
                  totalSlotMinutes > 0
                    ? totalSlotMinutes
                    : session.durationMinutes,
                );

                const slotTopicById = new Map(
                  session.scheduleSlots.map((s) => [s.id, s.topicLabel]),
                );

                return (
                  <li
                    key={session.key}
                    className="space-y-3 rounded-2xl border border-border/80 bg-background p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
                            <GraduationCap
                              className="size-4 text-brand"
                              aria-hidden="true"
                            />
                            {session.studentName}
                          </span>
                          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                            {session.programmeTitle}
                          </span>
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
                        <p className="text-xs text-muted-foreground">
                          {session.cohortTitle}
                          {session.tutorName
                            ? ` · Ustadh/Ustadha ${session.tutorName}`
                            : ""}
                        </p>
                      </div>

                      {session.meetingUrl ? (
                        <a
                          href={session.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
                        >
                          <span>Join session</span>
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
                          Link pending
                        </span>
                      )}
                    </div>

                    {session.scheduleSlots.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {session.scheduleSlots.map((slot) => (
                          <span
                            key={slot.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-muted/35 px-2.5 py-1 text-[11px] text-foreground"
                          >
                            <span className="font-mono font-semibold text-brand">
                              {slot.dayOfWeek}
                            </span>
                            <span>
                              {formatMinutesToWatLabel(slot.startMinutes)}
                            </span>
                            <span className="text-muted-foreground">
                              ({slot.durationMinutes}m)
                            </span>
                            {slot.topicLabel ? (
                              <span className="text-muted-foreground">
                                · {slot.topicLabel}
                              </span>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    ) : session.scheduleNote ? (
                      <p className="text-xs font-medium text-foreground">
                        {session.scheduleNote}
                      </p>
                    ) : null}

                    {session.materials.length ? (
                      <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/20 p-3">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                          <FolderOpen
                            className="size-3.5 text-gold"
                            aria-hidden="true"
                          />
                          Pre-schedule materials ({session.materials.length})
                        </p>
                        <ul className="divide-y divide-border/60 text-xs">
                          {session.materials.slice(0, 3).map((material) => {
                            const slotTopic = material.scheduleSlotId
                              ? slotTopicById.get(material.scheduleSlotId)
                              : null;

                            return (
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
                                    {slotTopic ? ` · ${slotTopic}` : ""}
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
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="No scheduled cohorts yet"
              description="Once your linked children are placed into active cohorts, their WAT timings and session links will appear here."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
