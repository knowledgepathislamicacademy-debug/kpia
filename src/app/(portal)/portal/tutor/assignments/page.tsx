import { AlertTriangle, Clock, FileText, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SubmissionAttachment } from "@/components/portal/submission-attachment";
import { SubmissionFeedbackHistory } from "@/components/portal/submission-feedback-history";
import { getTutorAssignmentsData } from "@/lib/dashboard/data";
import { CreateAssignmentForm, GradeSubmissionForm } from "../assignment-forms";
import {
  TutorAssignmentQueueFilter,
  type FilterableAssignmentItem,
} from "../assignment-queue-filter";
import { TutorDeleteSubmissionButton } from "../[section]/delete-submission-button";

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

function formatDueBadge(dueDate: Date | null, nowMs: number) {
  if (!dueDate) {
    return {
      label: "No deadline",
      className: "bg-muted text-muted-foreground",
    };
  }

  const dueMs = dueDate.getTime();
  const diffHours = (dueMs - nowMs) / (1000 * 60 * 60);
  const dateText = WAT_DATE_FORMATTER.format(dueDate);
  const timeText = WAT_TIME_FORMATTER.format(dueDate);

  if (diffHours < 0) {
    return {
      label: `Overdue · ${dateText} ${timeText}`,
      className: "bg-destructive/15 text-destructive",
    };
  }
  if (diffHours <= 48) {
    return {
      label: `Due soon · ${dateText} ${timeText}`,
      className: "bg-gold/20 text-foreground",
    };
  }
  return {
    label: `Due ${dateText} · ${timeText}`,
    className: "bg-muted text-muted-foreground",
  };
}

export default function TutorAssignmentsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <TutorAssignmentsContent />
    </DashboardContentBoundary>
  );
}

async function TutorAssignmentsContent() {
  const { approvalStatus, classes, assignments } =
    await getTutorAssignmentsData();
  const isApproved = approvalStatus === "APPROVED";
  const nowMs = Date.now();

  let totalPendingSubmissions = 0;
  let overdueAssignmentsCount = 0;

  const filterableItems: FilterableAssignmentItem[] = assignments.map(
    (assignment) => {
      const reviewedCount = assignment.submissions.filter((s) =>
        Boolean(
          s.feedbackText?.trim() ||
          s.feedbackAudioPath ||
          s.feedbackHistory.length > 0,
        ),
      ).length;
      const pendingCount = assignment.submissions.length - reviewedCount;
      totalPendingSubmissions += pendingCount;

      const isOverdue = Boolean(
        assignment.dueDate && assignment.dueDate.getTime() < nowMs,
      );
      if (isOverdue) overdueAssignmentsCount += 1;

      const dueBadge = formatDueBadge(assignment.dueDate, nowMs);

      return {
        id: assignment.id,
        classGroupId: assignment.classGroup.id,
        title: assignment.title,
        studentNames: assignment.submissions.map((s) => s.student.fullName),
        pendingCount,
        node: (
          <Card
            key={assignment.id}
            className="rounded-2xl border-border/80 shadow-sm"
          >
            <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base">
                      {assignment.title}
                    </CardTitle>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${dueBadge.className}`}
                    >
                      <Clock className="size-3" aria-hidden="true" />
                      {dueBadge.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {assignment.classGroup.title} · Published{" "}
                    {WAT_DATE_FORMATTER.format(assignment.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-muted-foreground">
                    {assignment.submissions.length}{" "}
                    {assignment.submissions.length === 1
                      ? "submission"
                      : "submissions"}
                  </span>
                  {assignment.submissions.length ? (
                    <>
                      <span className="rounded-full bg-brand/15 px-2.5 py-0.5 font-semibold text-brand">
                        {reviewedCount} reviewed
                      </span>
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                        {pendingCount} pending
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 p-5 sm:p-6">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground">
                {assignment.instructions}
              </p>

              {assignment.submissions.length ? (
                <div className="space-y-3 border-t border-border/70 pt-3.5">
                  {assignment.submissions.map((sub) => {
                    const isReviewed = Boolean(
                      sub.feedbackText?.trim() ||
                      sub.feedbackAudioPath ||
                      sub.feedbackHistory.length > 0,
                    );
                    const isLate = Boolean(
                      assignment.dueDate &&
                        sub.submittedAt.getTime() >
                          assignment.dueDate.getTime(),
                    );

                    return (
                      <div
                        key={sub.id}
                        className="space-y-2.5 rounded-xl border border-border/70 bg-muted/25 p-4 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">
                              {sub.student.fullName}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                isReviewed
                                  ? "bg-brand/15 text-brand"
                                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              }`}
                            >
                              {isReviewed ? "Reviewed" : "Pending"}
                            </span>
                            {assignment.dueDate ? (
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
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-background px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground ring-1 ring-border/70">
                              {sub.type} ·{" "}
                              {WAT_DATE_FORMATTER.format(sub.submittedAt)} ·{" "}
                              {WAT_TIME_FORMATTER.format(sub.submittedAt)}
                            </span>
                            <TutorDeleteSubmissionButton submissionId={sub.id} />
                          </div>
                        </div>

                        {sub.textContent ? (
                          <p className="whitespace-pre-wrap rounded-lg bg-background/80 p-2.5 text-foreground ring-1 ring-border/60">
                            {sub.textContent}
                          </p>
                        ) : null}

                        <SubmissionAttachment
                          submissionId={sub.id}
                          type={sub.type}
                          storagePath={sub.storagePath}
                        />

                        <SubmissionFeedbackHistory
                          entries={sub.feedbackHistory}
                          fallbackText={sub.feedbackText}
                          fallbackAuthor={sub.gradedBy?.fullName}
                        />

                        <GradeSubmissionForm
                          submissionId={sub.id}
                          currentFeedback={sub.feedbackText}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="border-t border-border/70 pt-3.5 text-xs text-muted-foreground">
                  No submissions yet.
                </p>
              )}
            </CardContent>
          </Card>
        ),
      };
    },
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Teaching workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Assignments &amp; grading
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Publish cohort assignments with required WAT cutoffs, monitor due
            windows, and review learner submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
            <FileText className="size-4 text-brand" aria-hidden="true" />
            {assignments.length}{" "}
            {assignments.length === 1 ? "assignment" : "assignments"}
          </span>
          {isApproved ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground">
                <Clock className="size-3.5 text-gold" aria-hidden="true" />
                {totalPendingSubmissions} pending review
              </span>
              {overdueAssignmentsCount > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/15 px-3.5 py-2 text-xs font-semibold text-destructive">
                  <AlertTriangle className="size-3.5" aria-hidden="true" />
                  {overdueAssignmentsCount} overdue
                </span>
              ) : null}
            </>
          ) : null}
        </div>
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
                Assignment tools unlock once your tutor profile is approved.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
              <CardTitle className="text-base">New assignment</CardTitle>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {classes.length ? (
                <CreateAssignmentForm classes={classes} />
              ) : (
                <EmptyState
                  title="No active cohorts"
                  description="Assign an active cohort before publishing assignments."
                />
              )}
            </CardContent>
          </Card>

          {assignments.length ? (
            <TutorAssignmentQueueFilter
              classes={classes}
              items={filterableItems}
            />
          ) : (
            <EmptyState
              title="No assignments yet"
              description="Use the form above to publish your first assignment."
            />
          )}
        </>
      )}
    </div>
  );
}
