"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderOpen,
  History,
  Link2,
  Search,
  Users,
  Video,
} from "lucide-react";
import { EmptyState } from "@/components/dashboard/empty-state";
import { formatSessionDateKey } from "@/lib/attendance/validation";

export interface AdminTutorRowItem {
  id: string;
  fullName: string;
  phone: string;
  timezone: string;
  email: string;
  isEmailVerified: boolean;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  isActive: boolean;
  createdAt: Date;
  isEligibleForCohorts: boolean;
  blockers: string[];
  activeClassCount: number;
  totalClassCount: number;
  connectedCohortCount: number;
  coTutorConnectionCount: number;
  totalScheduleSlots: number;
  totalMaterials: number;
  totalEnrollments: number;
  missingMeetingLinkCount: number;
  handoverCount: number;
  gradedSubmissionCount: number;
  lastHandoverAt: Date | null;
  classes: Array<{
    id: string;
    title: string;
    isActive: boolean;
    programmeTitle: string;
    category: string;
    enrollmentCount: number;
    assignmentCount: number;
    handoverCount: number;
    scheduleSlotCount: number;
    materialCount: number;
    hasMeetingUrl: boolean;
  }>;
  coTutorConnections: Array<{
    id: string;
    studentId: string;
    studentName: string;
    classGroupId: string;
    classGroupTitle: string;
    programmeTitle: string;
    isClassActive: boolean;
  }>;
}

type ReadinessFilter = "ALL" | "READY" | "BLOCKED" | "UNASSIGNED";

const FILTER_OPTIONS: Array<{ id: ReadinessFilter; label: string }> = [
  { id: "ALL", label: "All tutors" },
  { id: "READY", label: "Ready for cohorts" },
  { id: "BLOCKED", label: "Needs review" },
  { id: "UNASSIGNED", label: "Unassigned" },
];

export function TutorsDirectory({ tutors }: { tutors: AdminTutorRowItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ReadinessFilter>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tutors.filter((tutor) => {
      if (filter === "READY" && !tutor.isEligibleForCohorts) return false;
      if (filter === "BLOCKED" && tutor.isEligibleForCohorts) return false;
      if (filter === "UNASSIGNED" && tutor.connectedCohortCount > 0)
        return false;

      if (!q) return true;
      return (
        tutor.fullName.toLowerCase().includes(q) ||
        tutor.email.toLowerCase().includes(q) ||
        tutor.phone.toLowerCase().includes(q) ||
        tutor.classes.some((c) => c.title.toLowerCase().includes(q)) ||
        tutor.coTutorConnections.some(
          (a) =>
            a.studentName.toLowerCase().includes(q) ||
            a.classGroupTitle.toLowerCase().includes(q),
        )
      );
    });
  }, [tutors, query, filter]);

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
            placeholder="Search by tutor, email, cohort, or paired student…"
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
          {filtered.map((tutor) => (
            <li
              key={tutor.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-foreground">
                      {tutor.fullName}
                    </h3>
                    {tutor.isEligibleForCohorts ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                        Ready for cohorts
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="size-3" aria-hidden="true" />
                        {tutor.blockers.join(" · ")}
                      </span>
                    )}
                    {tutor.coTutorConnectionCount > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                        <Link2 className="size-3 text-brand" aria-hidden="true" />
                        {tutor.coTutorConnectionCount} co-tutor{" "}
                        {tutor.coTutorConnectionCount === 1
                          ? "pairing"
                          : "pairings"}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {tutor.email} · {tutor.phone} · {tutor.timezone}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/portal/admin/users?role=TUTOR&q=${encodeURIComponent(tutor.email)}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <span>Manage in Users</span>
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/portal/admin/classes"
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand/10 px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand/15"
                  >
                    <span>Cohorts &amp; placements</span>
                  </Link>
                </div>
              </div>

              <div className="mt-4 grid gap-2.5 border-t border-border/70 pt-3.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2">
                  <BookOpen className="size-4 text-brand" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-foreground">
                      {tutor.activeClassCount} lead /{" "}
                      {tutor.connectedCohortCount} connected
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Active cohorts ({tutor.totalClassCount} total)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2">
                  <Users className="size-4 text-gold" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-foreground">
                      {tutor.totalEnrollments} learners
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {tutor.coTutorConnectionCount} co-tutor linked
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2">
                  <History className="size-4 text-brand" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-foreground">
                      {tutor.handoverCount} handovers
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {tutor.lastHandoverAt
                        ? `Last ${formatSessionDateKey(tutor.lastHandoverAt)}`
                        : "No logs yet"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2">
                  <Video
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-foreground">
                      {tutor.totalScheduleSlots} slots · {tutor.totalMaterials}{" "}
                      files
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {tutor.missingMeetingLinkCount > 0
                        ? `${tutor.missingMeetingLinkCount} missing link`
                        : "Links ready"}{" "}
                      · {tutor.gradedSubmissionCount} graded
                    </p>
                  </div>
                </div>
              </div>

              {/* Lead cohorts */}
              {tutor.classes.length ? (
                <div className="mt-3 space-y-1.5">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Lead cohorts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {tutor.classes.map((cls) => (
                      <span
                        key={cls.id}
                        className={`inline-flex flex-wrap items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] ring-1 ring-border/70 ${
                          cls.isActive
                            ? "bg-background text-foreground"
                            : "bg-muted/60 text-muted-foreground"
                        }`}
                      >
                        <span className="font-medium">{cls.title}</span>
                        <span className="text-muted-foreground">
                          · {cls.enrollmentCount} placed
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-muted-foreground">
                          <CalendarClock
                            className="size-3 text-brand"
                            aria-hidden="true"
                          />
                          {cls.scheduleSlotCount}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-muted-foreground">
                          <FolderOpen
                            className="size-3 text-gold"
                            aria-hidden="true"
                          />
                          {cls.materialCount}
                        </span>
                        {!cls.hasMeetingUrl && cls.isActive ? (
                          <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                            No link
                          </span>
                        ) : null}
                        {!cls.isActive ? (
                          <span className="text-[10px] uppercase">
                            Archived
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Co-tutor student pairings */}
              {tutor.coTutorConnections.length ? (
                <div className="mt-3 space-y-1.5">
                  <p className="text-[11px] font-semibold text-muted-foreground">
                    Co-tutor student pairings
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {tutor.coTutorConnections.map((conn) => (
                      <span
                        key={conn.id}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] ring-1 ring-border/70 ${
                          conn.isClassActive
                            ? "bg-brand/5 text-foreground"
                            : "bg-muted/60 text-muted-foreground"
                        }`}
                      >
                        <Link2
                          className="size-3 text-brand"
                          aria-hidden="true"
                        />
                        <span className="font-medium">{conn.studentName}</span>
                        <span className="text-muted-foreground">
                          in {conn.classGroupTitle}
                        </span>
                        {!conn.isClassActive ? (
                          <span className="text-[10px] uppercase">
                            Archived
                          </span>
                        ) : null}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {!tutor.classes.length && !tutor.coTutorConnections.length ? (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5 text-gold" aria-hidden="true" />
                  No lead cohorts or co-tutor student pairings assigned yet.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No matching tutors"
          description="Adjust your search or readiness filter, or inspect tutor accounts in User accounts."
        />
      )}
    </div>
  );
}
