import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  GraduationCap,
  Layers,
  Link2,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { getAdminTutorsData } from "@/lib/dashboard/data";
import { formatTimezoneLabel } from "@/lib/schedules/meeting-url";
import { TutorsDirectory } from "@/app/(portal)/portal/admin/tutors/tutors-directory";

export default function AdminTutorsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminTutorsContent />
    </DashboardContentBoundary>
  );
}

async function AdminTutorsContent() {
  const { tutors, summary } = await getAdminTutorsData();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Tutors
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Track lead cohorts, active co-tutor student connections, WAT
            schedule readiness, meeting links, and handover activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/admin/classes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Classes &amp; placements</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <Link
            href="/portal/admin/users?role=TUTOR"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>Approval &amp; access</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel("Africa/Lagos")}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs">
            <GraduationCap className="size-4 text-brand" aria-hidden="true" />
            {summary.total} {summary.total === 1 ? "tutor" : "tutors"}
          </span>
        </div>
      </div>

      {/* KPI summary strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <UserCheck className="size-3.5 text-brand" aria-hidden="true" />
            Ready for cohorts
          </p>
          <p className="mt-0.5 text-xl font-bold text-brand">{summary.ready}</p>
          <p className="text-[10px] text-muted-foreground">
            of {summary.total} total tutors
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Users className="size-3.5 text-brand" aria-hidden="true" />
            Co-tutor links
          </p>
          <p className="mt-0.5 text-xl font-bold text-foreground">
            {summary.coTutorLinks}
          </p>
          <p className="text-[10px] text-muted-foreground">
            active student pairings
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Layers className="size-3.5 text-gold" aria-hidden="true" />
            Unassigned active
          </p>
          <p className="mt-0.5 text-xl font-bold text-foreground">
            {summary.unassigned}
          </p>
          <p className="text-[10px] text-muted-foreground">
            no lead or co-tutor cohort
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Link2 className="size-3.5 text-gold" aria-hidden="true" />
            Missing links
          </p>
          <p className="mt-0.5 text-xl font-bold text-foreground">
            {summary.missingLinks}
          </p>
          <p className="text-[10px] text-muted-foreground">
            active cohorts without URL
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs sm:col-span-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <ShieldAlert
              className="size-3.5 text-destructive"
              aria-hidden="true"
            />
            Needs review
          </p>
          <p className="mt-0.5 text-xl font-bold text-destructive">
            {summary.blocked}
          </p>
          <p className="text-[10px] text-muted-foreground">
            pending or blocked
          </p>
        </div>
      </div>

      <TutorsDirectory tutors={tutors} />
    </div>
  );
}
