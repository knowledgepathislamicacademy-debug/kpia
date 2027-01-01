import { formatSessionDateKey } from "@/lib/attendance/validation";

export interface FeedbackHistoryEntry {
  id: string;
  version: number;
  feedbackText: string;
  createdAt: Date | string;
  author: { fullName: string };
}

function formatFeedbackDate(value: Date | string): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return formatSessionDateKey(date);
}

export function SubmissionFeedbackHistory({
  entries,
  fallbackText,
  fallbackAuthor,
}: {
  entries: FeedbackHistoryEntry[];
  fallbackText?: string | null;
  fallbackAuthor?: string | null;
}) {
  const items: FeedbackHistoryEntry[] =
    entries.length > 0
      ? entries
      : fallbackText?.trim()
        ? [
            {
              id: "legacy-v1",
              version: 1,
              feedbackText: fallbackText.trim(),
              createdAt: "",
              author: { fullName: fallbackAuthor ?? "Tutor" },
            },
          ]
        : [];

  if (!items.length) {
    return (
      <p className="text-[11px] text-muted-foreground">
        Awaiting tutor feedback.
      </p>
    );
  }

  const [latest, ...older] = items;
  const latestDate = formatFeedbackDate(latest.createdAt);

  return (
    <div className="space-y-2 rounded-lg border border-border/70 bg-background p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-brand">
          Latest · v{latest.version} · {latest.author.fullName}
        </span>
        {latestDate ? (
          <span className="text-muted-foreground">{latestDate}</span>
        ) : null}
      </div>
      <p className="whitespace-pre-wrap text-xs text-foreground">
        {latest.feedbackText}
      </p>

      {older.length > 0 ? (
        <details className="pt-1 text-[11px]">
          <summary className="cursor-pointer font-medium text-muted-foreground hover:text-foreground">
            Previous versions ({older.length})
          </summary>
          <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto border-t border-border/60 pt-2 pr-1">
            {older.map((entry) => {
              const entryDate = formatFeedbackDate(entry.createdAt);
              return (
                <li key={entry.id} className="rounded-md bg-muted/40 p-2">
                  <div className="flex items-center justify-between gap-2 font-medium text-muted-foreground">
                    <span>
                      v{entry.version} · {entry.author.fullName}
                    </span>
                    {entryDate ? <span>{entryDate}</span> : null}
                  </div>
                  <p className="mt-0.5 whitespace-pre-wrap text-foreground">
                    {entry.feedbackText}
                  </p>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
