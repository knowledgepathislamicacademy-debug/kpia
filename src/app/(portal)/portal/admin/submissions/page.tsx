import { Download, FileAudio, History, Mic, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { SubmissionFeedbackHistory } from "@/components/portal/submission-feedback-history";
import { getAdminSubmissionsOversightData } from "@/lib/dashboard/data";
import { formatSessionDateKey } from "@/lib/attendance/validation";

export default function AdminSubmissionsOversightPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminSubmissionsOversightContent />
    </DashboardContentBoundary>
  );
}

async function AdminSubmissionsOversightContent() {
  const { submissions, handovers } = await getAdminSubmissionsOversightData();

  const reviewedCount = submissions.filter((sub) =>
    Boolean(
      sub.feedbackText?.trim() ||
      sub.feedbackAudioPath ||
      sub.feedbackHistory.length > 0,
    ),
  ).length;
  const pendingCount = submissions.length - reviewedCount;
  const voiceCount = submissions.filter((sub) => sub.type === "VOICE").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Submissions &amp; handover oversight
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Read-only audit of learner submissions, voice note inspection links,
            versioned feedback, and append-only tutor handovers.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
          Read-only oversight
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Total submissions
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {submissions.length}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Pending review
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-300">
              {pendingCount}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Voice submissions
            </p>
            <p className="mt-1 text-2xl font-bold text-brand">{voiceCount}</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Handover logs
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {handovers.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="text-base">
            Submitted work ({submissions.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {submissions.length ? (
            <ul className="max-h-[38rem] space-y-3 overflow-y-auto pr-1 text-xs">
              {submissions.map((sub) => {
                const isReviewed = Boolean(
                  sub.feedbackText?.trim() ||
                  sub.feedbackAudioPath ||
                  sub.feedbackHistory.length > 0,
                );
                const isVoice = sub.type === "VOICE";

                return (
                  <li
                    key={sub.id}
                    className="space-y-3 rounded-2xl border border-border/80 bg-background p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">
                            {sub.student.fullName}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            · {sub.assignment.title}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                            {isVoice ? (
                              <Mic className="size-3" aria-hidden="true" />
                            ) : null}
                            {sub.type}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {sub.assignment.classGroup.title} · Tutor:{" "}
                          {sub.assignment.classGroup.tutor.fullName} ·{" "}
                          {formatSessionDateKey(sub.submittedAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          isReviewed
                            ? "bg-brand/15 text-brand"
                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {isReviewed ? "Reviewed" : "Pending"}
                      </span>
                    </div>

                    {sub.textContent ? (
                      <div className="rounded-xl bg-muted/35 p-3 ring-1 ring-border/60">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Learner note / transcript
                        </p>
                        <p className="whitespace-pre-wrap text-foreground">
                          {sub.textContent}
                        </p>
                      </div>
                    ) : null}

                    {sub.storagePath || sub.feedbackAudioPath ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {sub.storagePath ? (
                          <a
                            href={`/api/submissions/${sub.id}/download`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-brand/25 bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/15"
                          >
                            {isVoice ? (
                              <FileAudio
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <Download
                                className="size-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {isVoice
                                ? "Inspect voice note"
                                : "Inspect attachment"}
                            </span>
                          </a>
                        ) : null}

                        {sub.feedbackAudioPath ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
                            <FileAudio
                              className="size-3.5 text-gold"
                              aria-hidden="true"
                            />
                            <span>Voice feedback attached</span>
                          </span>
                        ) : null}
                      </div>
                    ) : null}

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
            <EmptyState
              title="No submitted work yet"
              description="Submitted learner files, voice notes, and text answers will appear here."
            />
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <History className="size-4 text-gold" aria-hidden="true" />
            Append-only tutor handovers ({handovers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {handovers.length ? (
            <ul className="max-h-[30rem] space-y-2.5 overflow-y-auto pr-1 text-xs">
              {handovers.map((h) => (
                <li
                  key={h.id}
                  className="space-y-1.5 rounded-2xl border border-border/80 bg-background p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-foreground">
                      {h.classGroup.title} · {h.milestone}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {formatSessionDateKey(h.createdAt)} · {h.tutor.fullName}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap text-foreground">
                    {h.summary}
                  </p>
                  <p className="rounded-lg bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
                    <strong className="font-semibold text-foreground">
                      Next steps:
                    </strong>{" "}
                    {h.nextSteps}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No handovers logged yet"
              description="Immutable tutor handover entries will appear here as cohorts transition."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
