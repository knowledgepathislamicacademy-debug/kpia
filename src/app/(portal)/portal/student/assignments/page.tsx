import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquareQuote,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SubmissionAttachment } from "@/components/portal/submission-attachment";
import { SubmissionFeedbackHistory } from "@/components/portal/submission-feedback-history";
import { getStudentAssignmentsData } from "@/lib/dashboard/data";
import { StudentTextSubmissionForm } from "@/app/(portal)/portal/tutor/assignment-forms";
import { StudentMediaSubmissionForm } from "@/app/(portal)/portal/student/media-submission-form";
import { DeleteSubmissionButton } from "@/app/(portal)/portal/student/[section]/delete-submission-button";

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

export default function StudentAssignmentsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <StudentAssignmentsContent />
    </DashboardContentBoundary>
  );
}

async function StudentAssignmentsContent() {
  const { assignments } = await getStudentAssignmentsData();
  const nowMs = Date.now();

  const submittedCount = assignments.filter(
    (a) => a.submissions.length > 0,
  ).length;
  const openCount = assignments.length - submittedCount;
  const overdueOpenCount = assignments.filter(
    (a) =>
      a.submissions.length === 0 &&
      a.dueDate &&
      new Date(a.dueDate).getTime() < nowMs,
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Learning workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Assignments
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Cohort assignments with Africa/Lagos (WAT) cutoffs, submissions, and
            tutor feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/student/submissions"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>All submissions</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <FileText className="size-4 text-brand" aria-hidden="true" />
            {assignments.length}{" "}
            {assignments.length === 1 ? "assignment" : "assignments"}
          </span>
          {overdueOpenCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/15 px-3.5 py-2 text-xs font-semibold text-destructive">
              <AlertTriangle className="size-3.5" aria-hidden="true" />
              {overdueOpenCount} overdue
            </span>
          ) : null}
        </div>
      </div>

      {assignments.length ? (
        <>
          {/* Compact assignment summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Total assigned
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {assignments.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Open
              </p>
              <p className="mt-0.5 text-xl font-bold text-amber-700 dark:text-amber-300">
                {openCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Submitted
              </p>
              <p className="mt-0.5 text-xl font-bold text-brand">
                {submittedCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Overdue open
              </p>
              <p className="mt-0.5 text-xl font-bold text-destructive">
                {overdueOpenCount}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {assignments.map((assignment) => {
              const submissions = assignment.submissions;
              const hasAnySubmission = submissions.length > 0;
              const reviewedCount = submissions.filter((sub) =>
                Boolean(
                  sub.feedbackText?.trim() ||
                    sub.feedbackAudioPath ||
                    sub.feedbackHistory.length > 0,
                ),
              ).length;
              const dueDateObj = assignment.dueDate
                ? new Date(assignment.dueDate)
                : null;
              const dueBadge = formatDueBadge(dueDateObj, nowMs);

              return (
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
                          {assignment.classGroup.title}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {reviewedCount > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                            <MessageSquareQuote
                              className="size-3 text-gold"
                              aria-hidden="true"
                            />
                            {reviewedCount} feedback
                          </span>
                        ) : null}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            hasAnySubmission
                              ? "bg-brand/15 text-brand"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {hasAnySubmission ? (
                            <CheckCircle2
                              className="size-3"
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock className="size-3" aria-hidden="true" />
                          )}
                          {hasAnySubmission ? "Submitted" : "Open"}
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 p-5 sm:p-6">
                    <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground">
                      {assignment.instructions}
                    </p>

                    {hasAnySubmission ? (
                      <div className="space-y-2.5 rounded-xl border border-border/70 bg-muted/30 p-3.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-foreground">
                            Your submissions ({submissions.length})
                          </p>
                          {submissions.length > 2 ? (
                            <span className="text-[11px] text-muted-foreground">
                              Scroll to view all
                            </span>
                          ) : null}
                        </div>

                        <div className="max-h-[26rem] space-y-2.5 overflow-y-auto pr-1">
                          {submissions.map((sub) => {
                            const isReviewed = Boolean(
                              sub.feedbackText?.trim() ||
                                sub.feedbackAudioPath ||
                                sub.feedbackHistory.length > 0,
                            );
                            const submittedAtObj = new Date(sub.submittedAt);
                            const isLate = Boolean(
                              dueDateObj &&
                                submittedAtObj.getTime() > dueDateObj.getTime(),
                            );

                            return (
                              <div
                                key={sub.id}
                                className="space-y-2 rounded-xl bg-background p-3 ring-1 ring-border/70"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-foreground">
                                      {sub.type}
                                    </span>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        isReviewed
                                          ? "bg-brand/15 text-brand"
                                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                                      }`}
                                    >
                                      {isReviewed
                                        ? "Reviewed"
                                        : "Pending review"}
                                    </span>
                                    {dueDateObj ? (
                                      <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                          isLate
                                            ? "bg-destructive/15 text-destructive"
                                            : "bg-muted text-muted-foreground"
                                        }`}
                                      >
                                        {isLate ? "Late" : "On time"}
                                      </span>
                                    ) : null}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span>
                                      {WAT_DATE_FORMATTER.format(submittedAtObj)}{" "}
                                      ·{" "}
                                      {WAT_TIME_FORMATTER.format(submittedAtObj)}
                                    </span>
                                    <DeleteSubmissionButton
                                      submissionId={sub.id}
                                      disabled={isReviewed}
                                    />
                                  </div>
                                </div>

                                {sub.textContent ? (
                                  <p className="whitespace-pre-wrap text-foreground">
                                    {sub.type === "TEXT"
                                      ? sub.textContent
                                      : `Note: ${sub.textContent}`}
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
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    <div className="space-y-2.5 rounded-xl border border-border/70 bg-muted/15 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-foreground">
                          Submit work
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Send a written response, a file/voice note, or both.
                        </p>
                      </div>
                      <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
                        <StudentTextSubmissionForm
                          assignmentId={assignment.id}
                        />
                        <StudentMediaSubmissionForm
                          assignmentId={assignment.id}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <EmptyState
          title="No assignments yet"
          description="Assignments for your active cohorts will appear here once posted by your tutor."
        />
      )}
    </div>
  );
}
