import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SubmissionFeedbackHistory } from "@/components/portal/submission-feedback-history";
import { getParentChildrenPageData } from "@/lib/dashboard/data";
import { LinkChildForm, UnlinkChildButton } from "./link-child-form";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Mic,
  Users,
} from "lucide-react";
import { formatSessionDateKey } from "@/lib/attendance/validation";
import { formatMinutesToWatLabel } from "@/lib/schedules/meeting-url";

const WAT_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Lagos",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const WAT_TIME_FORMATTER = new Intl.DateTimeFormat("en-NG", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

interface ChildSlotPreview {
  id: string;
  dayOfWeek: string;
  startMinutes: number;
  durationMinutes: number;
}

function ParentSubmissionAttachment({
  submissionId,
  type,
  storagePath,
}: {
  submissionId: string;
  type: string;
  storagePath: string | null;
}) {
  if (!storagePath) return null;

  const downloadUrl = `/api/submissions/${submissionId}/download`;

  if (type === "VOICE") {
    return (
      <div className="mt-2 space-y-1">
        <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Mic className="size-3 text-brand" aria-hidden="true" />
          Voice recording
        </p>
        <audio
          controls
          preload="none"
          src={downloadUrl}
          className="h-9 w-full max-w-md"
        />
      </div>
    );
  }

  return (
    <a
      href={downloadUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/15"
    >
      <Download className="size-3.5" aria-hidden="true" />
      Download attachment
    </a>
  );
}

export default function ParentChildrenPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <ParentChildrenContent />
    </DashboardContentBoundary>
  );
}

async function ParentChildrenContent() {
  const { links } = await getParentChildrenPageData();

  const totalActivePlacements = links.reduce(
    (sum, { student }) =>
      sum + student.enrollments.filter((e) => e.status === "ACTIVE").length,
    0,
  );
  const totalReviewedSubmissions = links.reduce(
    (sum, { student }) =>
      sum +
      (student.submissions ?? []).filter((sub) =>
        Boolean(
          sub.feedbackText?.trim() ||
            sub.feedbackAudioPath ||
            sub.feedbackHistory.length > 0,
        ),
      ).length,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Family workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My child/children
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Link your child&apos;s verified student account to track programme
            placement, WAT schedules, attendance, and assignment feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/parent/schedule"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Family schedule</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            Africa/Lagos (WAT)
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <Users className="size-4 text-brand" aria-hidden="true" />
            {links.length} linked {links.length === 1 ? "child" : "children"}
          </span>
        </div>
      </div>

      {links.length ? (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Linked children
            </p>
            <p className="mt-0.5 text-xl font-bold text-foreground">
              {links.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Active cohorts
            </p>
            <p className="mt-0.5 text-xl font-bold text-brand">
              {totalActivePlacements}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
            <p className="text-[11px] font-medium text-muted-foreground">
              Reviewed work
            </p>
            <p className="mt-0.5 text-xl font-bold text-gold">
              {totalReviewedSubmissions}
            </p>
          </div>
        </div>
      ) : null}

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="text-base">Link a student account</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <LinkChildForm />
        </CardContent>
      </Card>

      {links.length ? (
        <ul className="space-y-4">
          {links.map(({ id, student }) => {
            const submissions = student.submissions ?? [];
            const attendance = student.attendance ?? [];
            const activeEnrollments = student.enrollments.filter(
              (e) => e.status === "ACTIVE",
            );
            const awaitingEnrollments = student.enrollments.filter(
              (e) => e.status !== "ACTIVE",
            );
            const recentAttendance = attendance.slice(0, 6);
            const presentRecentCount = recentAttendance.filter(
              (r) => r.status === "PRESENT",
            ).length;

            return (
              <li
                key={id}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-foreground">
                        {student.fullName}
                      </h3>
                      <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                        {activeEnrollments.length} active
                      </span>
                      {awaitingEnrollments.length > 0 ? (
                        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          {awaitingEnrollments.length} awaiting placement
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {student.user.email} · Account status:{" "}
                      <strong className="font-medium text-foreground">
                        {student.approvalStatus}
                      </strong>
                    </p>
                  </div>
                  <UnlinkChildButton linkId={id} studentName={student.fullName} />
                </div>

                <div className="mt-4 border-t border-border/70 pt-3.5">
                  {student.enrollments.length ? (
                    <div className="space-y-3 text-xs">
                      {activeEnrollments.length > 0 ? (
                        <div className="space-y-2">
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-brand">
                            <CheckCircle2
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Active placements
                          </p>
                          <ul className="space-y-2">
                            {activeEnrollments.map((enr) => {
                              const slots = (
                                enr.classGroup as
                                  | { scheduleSlots?: ChildSlotPreview[] }
                                  | null
                                  | undefined
                              )?.scheduleSlots;

                              return (
                                <li
                                  key={enr.id}
                                  className="space-y-2 rounded-xl border border-border/60 bg-muted/40 px-3.5 py-2.5"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="space-y-0.5">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold text-foreground">
                                          {enr.programme.title}
                                        </span>
                                        {enr.levelNote ? (
                                          <span className="rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border/70">
                                            Level: {enr.levelNote}
                                          </span>
                                        ) : null}
                                      </div>
                                      <p className="text-muted-foreground">
                                        {enr.classGroup
                                          ? `${enr.classGroup.title}${enr.classGroup.tutor ? ` · Ustadh/Ustadha ${enr.classGroup.tutor.fullName}` : ""}${enr.classGroup.scheduleNote ? ` · ${enr.classGroup.scheduleNote}` : ""}`
                                          : "Active placement"}
                                      </p>
                                    </div>

                                    {enr.classGroup?.meetingUrl ? (
                                      <a
                                        href={enr.classGroup.meetingUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-full bg-brand/15 px-3 py-1 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/20"
                                      >
                                        Join session
                                        <ExternalLink
                                          className="size-3"
                                          aria-hidden="true"
                                        />
                                      </a>
                                    ) : null}
                                  </div>

                                  {slots?.length ? (
                                    <div className="flex flex-wrap gap-1.5">
                                      {slots.map((slot) => (
                                        <span
                                          key={slot.id}
                                          className="inline-flex items-center gap-1 rounded-lg border border-border/70 bg-background px-2 py-0.5 text-[10px] text-foreground"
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
                                  ) : null}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ) : null}

                      {awaitingEnrollments.length > 0 ? (
                        <div className="space-y-2">
                          <p className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                            <Clock className="size-3.5" aria-hidden="true" />
                            Awaiting placement
                          </p>
                          <ul className="space-y-2">
                            {awaitingEnrollments.map((enr) => (
                              <li
                                key={enr.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/5 px-3.5 py-2.5 ring-1 ring-amber-500/20"
                              >
                                <div className="space-y-0.5">
                                  <span className="font-semibold text-foreground">
                                    {enr.programme.title}
                                  </span>
                                  {enr.levelNote ? (
                                    <span className="ml-2 text-muted-foreground">
                                      · Level: {enr.levelNote}
                                    </span>
                                  ) : null}
                                </div>
                                <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                                  {enr.status.replaceAll("_", " ")}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No active programme enrollments yet. Register for a
                      programme to begin placement.
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-border/70 pt-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Recent attendance
                    </p>
                    {attendance.length ? (
                      <span className="text-[11px] text-muted-foreground">
                        {presentRecentCount}/{recentAttendance.length} present in
                        last {recentAttendance.length}
                      </span>
                    ) : null}
                  </div>
                  {recentAttendance.length ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      {recentAttendance.map((rec) => (
                        <li
                          key={rec.id}
                          className="rounded-full bg-muted/60 px-2.5 py-1 text-foreground"
                        >
                          {formatSessionDateKey(rec.sessionDate)} ·{" "}
                          {rec.classGroup.title}: <strong>{rec.status}</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      No attendance sessions recorded yet.
                    </p>
                  )}
                </div>

                <div className="mt-4 border-t border-border/70 pt-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      Assignments &amp; submissions ({submissions.length})
                    </p>
                    <span className="text-[10px] text-muted-foreground">
                      Read-only
                    </span>
                  </div>

                  {submissions.length ? (
                    <ul className="mt-2 max-h-[26rem] space-y-2.5 overflow-y-auto pr-1 text-xs">
                      {submissions.map((sub) => {
                        const isReviewed = Boolean(
                          sub.feedbackText?.trim() ||
                            sub.feedbackAudioPath ||
                            sub.feedbackHistory.length > 0,
                        );
                        const submittedAtObj = new Date(sub.submittedAt);
                        const dueDateObj = sub.assignment.dueDate
                          ? new Date(sub.assignment.dueDate)
                          : null;
                        const isLate = Boolean(
                          dueDateObj &&
                            submittedAtObj.getTime() > dueDateObj.getTime(),
                        );

                        return (
                          <li
                            key={sub.id}
                            className="space-y-2 rounded-xl border border-border/70 bg-muted/30 p-3.5"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="space-y-0.5">
                                <p className="font-semibold text-foreground">
                                  {sub.assignment.title}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {sub.assignment.classGroup.title} · {sub.type}{" "}
                                  · Submitted{" "}
                                  {WAT_DATE_FORMATTER.format(submittedAtObj)} ·{" "}
                                  {WAT_TIME_FORMATTER.format(submittedAtObj)}{" "}
                                  WAT
                                  {dueDateObj
                                    ? ` · Due ${WAT_DATE_FORMATTER.format(dueDateObj)} · ${WAT_TIME_FORMATTER.format(dueDateObj)} WAT`
                                    : ""}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {dueDateObj ? (
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                      isLate
                                        ? "bg-destructive/15 text-destructive"
                                        : "bg-background text-muted-foreground ring-1 ring-border/70"
                                    }`}
                                  >
                                    {isLate ? "Late" : "On time"}
                                  </span>
                                ) : null}
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                    isReviewed
                                      ? "bg-brand/15 text-brand"
                                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                  }`}
                                >
                                  {isReviewed
                                    ? "Reviewed"
                                    : "Pending review"}
                                </span>
                              </div>
                            </div>

                            {sub.textContent ? (
                              <p className="whitespace-pre-wrap rounded-lg bg-background p-2.5 text-foreground ring-1 ring-border/60">
                                {sub.type === "TEXT"
                                  ? sub.textContent
                                  : `Note: ${sub.textContent}`}
                              </p>
                            ) : null}

                            <ParentSubmissionAttachment
                              submissionId={sub.id}
                              type={sub.type}
                              storagePath={sub.storagePath}
                            />

                            <SubmissionFeedbackHistory
                              entries={sub.feedbackHistory}
                              fallbackText={sub.feedbackText}
                              fallbackAuthor={sub.gradedBy?.fullName}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      No assignment submissions recorded yet.
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          title="No linked children yet"
          description="Use the form above with your child's registered student email address to link their profile."
        />
      )}
    </div>
  );
}
