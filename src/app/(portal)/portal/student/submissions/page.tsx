import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SubmissionAttachment } from "@/components/portal/submission-attachment";
import { SubmissionFeedbackHistory } from "@/components/portal/submission-feedback-history";
import { getStudentAssignmentsData } from "@/lib/dashboard/data";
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

export default function StudentSubmissionsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <StudentSubmissionsContent />
    </DashboardContentBoundary>
  );
}

async function StudentSubmissionsContent() {
  const { submissions } = await getStudentAssignmentsData();

  const reviewedCount = submissions.filter((sub) =>
    Boolean(
      sub.feedbackText?.trim() ||
        sub.feedbackAudioPath ||
        sub.feedbackHistory.length > 0,
    ),
  ).length;
  const pendingCount = submissions.length - reviewedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Learning workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My submissions
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            History of your submitted responses, attachments, WAT timestamps,
            and tutor feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/student/assignments"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Assignments</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <ClipboardCheck className="size-4 text-brand" aria-hidden="true" />
            {submissions.length}{" "}
            {submissions.length === 1 ? "submission" : "submissions"}
          </span>
        </div>
      </div>

      {submissions.length ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Total submitted
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {submissions.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Reviewed
              </p>
              <p className="mt-0.5 text-xl font-bold text-brand">
                {reviewedCount}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="text-[11px] font-medium text-muted-foreground">
                Pending review
              </p>
              <p className="mt-0.5 text-xl font-bold text-amber-700 dark:text-amber-300">
                {pendingCount}
              </p>
            </div>
          </div>

          <Card className="rounded-2xl border-border/80 shadow-sm">
            <CardContent className="divide-y divide-border/70 p-0">
              {submissions.map((sub) => {
                const isReviewed = Boolean(
                  sub.feedbackText?.trim() ||
                    sub.feedbackAudioPath ||
                    sub.feedbackHistory.length > 0,
                );
                const submittedAtObj = new Date(sub.submittedAt);
                const assignmentDueDate = (
                  sub.assignment as { dueDate?: Date | string | null }
                ).dueDate;
                const dueDateObj = assignmentDueDate
                  ? new Date(assignmentDueDate)
                  : null;
                const isLate = Boolean(
                  dueDateObj &&
                    submittedAtObj.getTime() > dueDateObj.getTime(),
                );

                return (
                  <div key={sub.id} className="space-y-3 p-5 text-xs sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-foreground">
                          {sub.assignment.title}
                        </p>
                        <p className="text-muted-foreground">
                          {sub.assignment.classGroup.title} ·{" "}
                          <span className="font-medium text-foreground">
                            {sub.type}
                          </span>{" "}
                          · {WAT_DATE_FORMATTER.format(submittedAtObj)} ·{" "}
                          {WAT_TIME_FORMATTER.format(submittedAtObj)} WAT
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isReviewed
                              ? "bg-brand/15 text-brand"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {isReviewed ? (
                            <CheckCircle2
                              className="size-3"
                              aria-hidden="true"
                            />
                          ) : (
                            <Clock className="size-3" aria-hidden="true" />
                          )}
                          {isReviewed ? "Reviewed" : "Pending review"}
                        </span>
                        {dueDateObj ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isLate
                                ? "bg-destructive/15 text-destructive"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {isLate ? "Late" : "On time"}
                          </span>
                        ) : null}
                        <DeleteSubmissionButton
                          submissionId={sub.id}
                          disabled={isReviewed}
                        />
                      </div>
                    </div>

                    {sub.textContent ? (
                      <p className="whitespace-pre-wrap rounded-xl border border-border/60 bg-muted/35 p-3 leading-relaxed text-foreground">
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
            </CardContent>
          </Card>
        </>
      ) : (
        <EmptyState
          title="No submissions yet"
          description="Open Assignments to submit your first response."
        />
      )}
    </div>
  );
}
