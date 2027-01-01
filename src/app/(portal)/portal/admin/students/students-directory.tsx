"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Link2, Search, Users } from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";

export interface AdminStudentTutorAssignmentItem {
  id: string;
  subjectLabel: string | null;
  tutor: { id: string; fullName: string };
}

export interface AdminStudentEnrollmentItem {
  id: string;
  status: string;
  levelNote: string | null;
  programme: { title: string; category?: string };
  classGroup: {
    id?: string;
    title: string;
    tutor: { fullName: string } | null;
  } | null;
  tutorAssignments?: AdminStudentTutorAssignmentItem[];
}

export interface AdminStudentItem {
  id: string;
  fullName: string;
  phone: string | null;
  timezone?: string | null;
  approvalStatus: string;
  isActive: boolean;
  user: { email: string };
  studentLinks: Array<{
    parent: { id: string; fullName: string };
  }>;
  enrollments: AdminStudentEnrollmentItem[];
}

type StudentFilter = "ALL" | "PENDING_PLACEMENT" | "UNLINKED" | "DISABLED";

const FILTER_OPTIONS: Array<{ id: StudentFilter; label: string }> = [
  { id: "ALL", label: "All learners" },
  { id: "PENDING_PLACEMENT", label: "Pending placement" },
  { id: "UNLINKED", label: "No guardian" },
  { id: "DISABLED", label: "Disabled" },
];

export function StudentsDirectory({
  students,
}: {
  students: AdminStudentItem[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StudentFilter>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((student) => {
      const hasPendingPlacement = student.enrollments.some(
        (e) => e.status === "PENDING_PLACEMENT" || !e.classGroup,
      );
      const isUnlinked = student.studentLinks.length === 0;

      if (filter === "PENDING_PLACEMENT" && !hasPendingPlacement) return false;
      if (filter === "UNLINKED" && !isUnlinked) return false;
      if (filter === "DISABLED" && student.isActive) return false;

      if (!q) return true;
      return (
        student.fullName.toLowerCase().includes(q) ||
        student.user.email.toLowerCase().includes(q) ||
        (student.phone ?? "").toLowerCase().includes(q) ||
        student.studentLinks.some((l) =>
          l.parent.fullName.toLowerCase().includes(q),
        ) ||
        student.enrollments.some(
          (e) =>
            e.programme.title.toLowerCase().includes(q) ||
            (e.classGroup?.title ?? "").toLowerCase().includes(q) ||
            (e.classGroup?.tutor?.fullName ?? "").toLowerCase().includes(q) ||
            (e.tutorAssignments ?? []).some((a) =>
              a.tutor.fullName.toLowerCase().includes(q),
            ),
        )
      );
    });
  }, [students, query, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by learner, email, guardian, cohort, or tutor…"
            className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-brand text-brand-foreground"
                    : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length ? (
        <ul className="space-y-3">
          {filtered.map((student) => {
            const parentNames = student.studentLinks.map(
              (l) => l.parent.fullName,
            );
            const pendingCount = student.enrollments.filter(
              (e) => e.status === "PENDING_PLACEMENT" || !e.classGroup,
            ).length;
            const coTutorCount = student.enrollments.reduce(
              (sum, e) => sum + (e.tutorAssignments?.length ?? 0),
              0,
            );

            return (
              <li
                key={student.id}
                className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground">
                        {student.fullName}
                      </p>
                      {pendingCount > 0 ? (
                        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                          {pendingCount} pending placement
                        </span>
                      ) : null}
                      {coTutorCount > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                          <Link2 className="size-3" aria-hidden="true" />
                          {coTutorCount} co-tutor{" "}
                          {coTutorCount === 1 ? "pairing" : "pairings"}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 break-all text-xs text-muted-foreground">
                      {student.user.email}
                      {student.phone ? ` · ${student.phone}` : ""}
                      {student.timezone ? ` · ${student.timezone}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-brand/10 px-2.5 py-1 font-semibold text-brand">
                      {student.approvalStatus}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 font-medium ${
                        student.isActive
                          ? "bg-muted text-muted-foreground"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {student.isActive ? "Active" : "Disabled"}
                    </span>
                    <Link
                      href={`/portal/admin/users?role=STUDENT&q=${encodeURIComponent(student.user.email)}`}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-border bg-background px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      <span>Account</span>
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5 text-gold" aria-hidden="true" />
                    <span>
                      Linked guardians:{" "}
                      {parentNames.length
                        ? parentNames.join(", ")
                        : "None linked yet"}
                    </span>
                  </span>
                  {student.enrollments.length ? (
                    <Link
                      href="/portal/admin/classes"
                      className="text-[11px] font-semibold text-brand hover:underline"
                    >
                      Manage placements
                    </Link>
                  ) : null}
                </div>

                {student.enrollments.length ? (
                  <ul className="mt-3 space-y-2 border-t border-border/70 pt-3 text-xs">
                    {student.enrollments.map((enr) => (
                      <li
                        key={enr.id}
                        className="space-y-1.5 rounded-xl bg-background px-3 py-2.5 ring-1 ring-border/70"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-foreground">
                              {enr.programme.title}
                            </span>
                            {enr.levelNote ? (
                              <span className="ml-2 text-muted-foreground">
                                · Level: {enr.levelNote}
                              </span>
                            ) : null}
                          </div>
                          <span
                            className={
                              enr.classGroup
                                ? "text-muted-foreground"
                                : "font-medium text-amber-700 dark:text-amber-300"
                            }
                          >
                            {enr.classGroup
                              ? `${enr.classGroup.title}${enr.classGroup.tutor ? ` · Lead: ${enr.classGroup.tutor.fullName}` : ""}`
                              : enr.status.replaceAll("_", " ")}
                          </span>
                        </div>

                        {enr.tutorAssignments?.length ? (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {enr.tutorAssignments.map((assignment) => (
                              <span
                                key={assignment.id}
                                className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[10px] font-medium text-foreground"
                              >
                                <Link2
                                  className="size-2.5 text-brand"
                                  aria-hidden="true"
                                />
                                Co-tutor: {assignment.tutor.fullName}
                                {assignment.subjectLabel
                                  ? ` · ${assignment.subjectLabel}`
                                  : ""}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          title="No matching student profiles"
          description="Try changing your search or filter, or check User accounts for newly registered learners."
        />
      )}
    </div>
  );
}
