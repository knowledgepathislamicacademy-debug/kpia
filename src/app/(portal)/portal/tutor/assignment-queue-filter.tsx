"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";

interface CohortOption {
  id: string;
  title: string;
}

export type AssignmentReviewBucket = "ALL" | "NEEDS_REVIEW" | "REVIEWED";

export interface FilterableAssignmentItem {
  id: string;
  classGroupId: string;
  title: string;
  studentNames: string[];
  pendingCount: number;
  node: ReactNode;
}

export function TutorAssignmentQueueFilter({
  classes,
  items,
}: {
  classes: CohortOption[];
  items: FilterableAssignmentItem[];
}) {
  const [selectedCohortId, setSelectedCohortId] = useState<string>("ALL");
  const [reviewBucket, setReviewBucket] =
    useState<AssignmentReviewBucket>("ALL");
  const [query, setQuery] = useState("");

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return items.filter((item) => {
      if (selectedCohortId !== "ALL" && item.classGroupId !== selectedCohortId) {
        return false;
      }
      if (reviewBucket === "NEEDS_REVIEW" && item.pendingCount === 0) {
        return false;
      }
      if (reviewBucket === "REVIEWED" && item.pendingCount > 0) {
        return false;
      }
      if (normalizedQuery) {
        const matchesTitle = item.title.toLowerCase().includes(normalizedQuery);
        const matchesStudent = item.studentNames.some((name) =>
          name.toLowerCase().includes(normalizedQuery),
        );
        if (!matchesTitle && !matchesStudent) return false;
      }
      return true;
    });
  }, [items, selectedCohortId, reviewBucket, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 text-xs shadow-sm">
        <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assignment or learner…"
            aria-label="Search assignment or learner"
            className="h-9 w-full rounded-xl border border-input bg-background pl-8 pr-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by review status"
            value={reviewBucket}
            onChange={(e) =>
              setReviewBucket(e.target.value as AssignmentReviewBucket)
            }
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground"
          >
            <option value="ALL">All statuses</option>
            <option value="NEEDS_REVIEW">Needs review</option>
            <option value="REVIEWED">All reviewed</option>
          </select>

          <label htmlFor="tutor-cohort-filter" className="sr-only">
            Filter submissions by cohort
          </label>
          <select
            id="tutor-cohort-filter"
            value={selectedCohortId}
            onChange={(e) => setSelectedCohortId(e.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground"
          >
            <option value="ALL">All cohorts ({items.length})</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredItems.length ? (
        <div className="space-y-4">
          {filteredItems.map((item) => item.node)}
        </div>
      ) : (
        <p className="rounded-2xl border border-border/80 bg-card p-6 text-center text-xs text-muted-foreground">
          No assignments match the active filters.
        </p>
      )}
    </div>
  );
}
