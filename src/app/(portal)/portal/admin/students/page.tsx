import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  GraduationCap,
  Link2,
  Users,
} from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";
import { getAdminStudentsData } from "@/lib/dashboard/data";
import { formatTimezoneLabel } from "@/lib/schedules/meeting-url";
import {
  StudentsFilters,
  type StudentFilterValue,
} from "@/app/(portal)/portal/admin/students/students-filters";

const VALID_FILTERS: StudentFilterValue[] = [
  "pending-placement",
  "unlinked",
  "disabled",
];

export default function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminStudentsContent searchParams={searchParams} />
    </DashboardContentBoundary>
  );
}

async function AdminStudentsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const filterValue =
    typeof params.filter === "string" &&
    VALID_FILTERS.includes(params.filter as StudentFilterValue)
      ? (params.filter as StudentFilterValue)
      : undefined;
  const search = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const requestedPage =
    typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage)
    ? Math.min(10_000, Math.max(1, requestedPage))
    : 1;

  const data = await getAdminStudentsData({
    search,
    filter: filterValue,
    page,
    pageSize: 15,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Student profiles
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Review learner accounts, verified parent links, learning levels, lead
            tutors, and active co-tutor pairings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/admin/tutors"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Tutors</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <Link
            href="/portal/admin/classes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Placement queue</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel("Africa/Lagos")}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs">
            <GraduationCap className="size-4 text-brand" aria-hidden="true" />
            {data.total} {data.total === 1 ? "match" : "matches"}
          </span>
        </div>
      </div>

      {/* KPI summary strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Total learners
          </p>
          <p className="mt-0.5 text-xl font-bold text-foreground">
            {data.summary.totalLearners}
          </p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Placed in cohorts
          </p>
          <p className="mt-0.5 text-xl font-bold text-brand">
            {data.summary.placedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            Pending placement
          </p>
          <p className="mt-0.5 text-xl font-bold text-amber-700 dark:text-amber-300">
            {data.summary.pendingPlacementCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="text-[11px] font-medium text-muted-foreground">
            No guardian linked
          </p>
          <p className="mt-0.5 text-xl font-bold text-foreground">
            {data.summary.unlinkedGuardianCount}
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
        }
      >
        <StudentsFilters filterValue={filterValue} />
      </Suspense>

      {data.students.length ? (
        <ul className="space-y-3">
          {data.students.map((student) => {
            const parentNames = student.studentLinks.map(
              (l) => l.parent.fullName,
            );
            const pendingCount = student.enrollments.filter(
              (e) => e.status === "PENDING_PLACEMENT" || !e.classGroup,
            ).length;
            const coTutorCount = student.enrollments.reduce(
              (sum, e) => sum + e.tutorAssignments.length,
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

                        {enr.tutorAssignments.length ? (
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

      <Suspense fallback={null}>
        <Pagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          label="Student list pages"
        />
      </Suspense>
    </div>
  );
}
