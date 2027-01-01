import Link from "next/link";
import {
  BookOpen,
  CalendarClock,
  Clock,
  Download,
  ExternalLink,
  FolderOpen,
  History,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getTutorScheduleData } from "@/lib/dashboard/data";
import {
  formatDurationLabel,
  formatMinutesToWatLabel,
  formatTimezoneLabel,
} from "@/lib/schedules/meeting-url";
import { formatSessionDateKey } from "@/lib/attendance/validation";
import { CreateTutorHandoverForm } from "../handover-form";

const WAT_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function TutorClassesPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <TutorClassesContent />
    </DashboardContentBoundary>
  );
}

async function TutorClassesContent() {
  const { approvalStatus, timezone, classes } = await getTutorScheduleData();
  const isApproved = approvalStatus === "APPROVED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Teaching workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My classes
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Cohort roster overview, WAT schedule slots, pre-schedule materials,
            and append-only handover logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
            <BookOpen className="size-4 text-brand" aria-hidden="true" />
            {classes.length} {classes.length === 1 ? "class" : "classes"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            Timezone: {formatTimezoneLabel(timezone)}
          </span>
        </div>
      </div>

      {!isApproved ? (
        <EmptyState
          title="Tutor approval pending"
          description="Assigned cohorts will appear here once your profile is approved."
        />
      ) : classes.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {classes.map((classGroup) => {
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
              <li key={classGroup.id}>
                <Card className="flex h-full flex-col rounded-2xl border-border/80 shadow-sm">
                  <CardHeader className="border-b border-border/70 px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">
                          {classGroup.title}
                        </CardTitle>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {classGroup.programme.title} ·{" "}
                          {classGroup.programme.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                          <Users className="size-3" aria-hidden="true" />
                          {classGroup.enrollments.length}
                        </span>
                        {materials.length ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                            <FolderOpen
                              className="size-3 text-gold"
                              aria-hidden="true"
                            />
                            {materials.length}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>
                          {classGroup.scheduleNote ?? "No schedule note yet"}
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
                                {formatMinutesToWatLabel(slot.startMinutes)}
                              </span>
                              <span className="text-muted-foreground">
                                ({slot.durationMinutes}m)
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {classGroup.enrollments.length ? (
                        <ul className="space-y-1.5 text-xs">
                          {classGroup.enrollments.map((enr) => (
                            <li
                              key={enr.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-2.5 py-1.5"
                            >
                              <span className="truncate font-medium text-foreground">
                                {enr.student.fullName}
                              </span>
                              {enr.levelNote ? (
                                <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-[11px] text-muted-foreground ring-1 ring-border/70">
                                  {enr.levelNote}
                                </span>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No active learners placed yet.
                        </p>
                      )}

                      {materials.length ? (
                        <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/20 p-3">
                          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
                            <FolderOpen
                              className="size-3.5 text-gold"
                              aria-hidden="true"
                            />
                            Pre-schedule materials ({materials.length})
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

                      <div className="space-y-2 rounded-xl border border-border/70 bg-card p-3">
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

                        {classGroup.handovers.length ? (
                          <ul className="space-y-2 text-[11px] text-muted-foreground">
                            {classGroup.handovers.map((handover) => (
                              <li
                                key={handover.id}
                                className="space-y-0.5 border-t border-border/60 pt-1.5 first:border-t-0 first:pt-0"
                              >
                                <p className="font-semibold text-foreground">
                                  {handover.milestone} ·{" "}
                                  {WAT_DATE_FORMATTER.format(
                                    new Date(handover.createdAt),
                                  ) || formatSessionDateKey(handover.createdAt)}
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
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            No handovers recorded yet.
                          </p>
                        )}

                        <CreateTutorHandoverForm
                          classGroupId={classGroup.id}
                          classTitle={classGroup.title}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                      <Link
                        href="/portal/tutor/schedule"
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                      >
                        Edit schedule &amp; link
                      </Link>
                      <Link
                        href="/portal/tutor/attendance"
                        className="rounded-lg bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand/15"
                      >
                        Mark attendance
                      </Link>
                      {classGroup.meetingUrl ? (
                        <a
                          href={classGroup.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
                        >
                          <span>Join</span>
                          <ExternalLink
                            className="size-3"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          title="No active classes assigned"
          description="When the academy assigns cohorts to your profile, they will appear here."
        />
      )}
    </div>
  );
}
