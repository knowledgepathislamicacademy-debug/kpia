import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Clock,
  FolderOpen,
  Layers,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { getTutorScheduleData } from "@/lib/dashboard/data";
import { formatTimezoneLabel } from "@/lib/schedules/meeting-url";
import { TutorScheduleEditor } from "../schedule-form";

export default function TutorSchedulePage() {
  return (
    <DashboardContentBoundary cards={2}>
      <TutorScheduleContent />
    </DashboardContentBoundary>
  );
}

async function TutorScheduleContent() {
  const { approvalStatus, timezone, classes } = await getTutorScheduleData();
  const isApproved = approvalStatus === "APPROVED";

  const totalSlots = classes.reduce(
    (sum, cls) => sum + cls.scheduleSlots.length,
    0,
  );
  const totalMaterials = classes.reduce(
    (sum, cls) => sum + cls.materials.length,
    0,
  );
  const cohortsWithLinks = classes.filter((cls) =>
    Boolean(cls.meetingUrl),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Teaching workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Class schedule &amp; links
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage session notes,{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              https://
            </code>{" "}
            meeting links, WAT time slots, and private R2 pre-schedule
            materials.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portal/tutor/classes"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-muted"
          >
            <span>My classes</span>
            <ArrowUpRight className="size-3.5 text-brand" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
            <CalendarClock className="size-4 text-brand" aria-hidden="true" />
            {formatTimezoneLabel(timezone)}
          </span>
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
                Schedule notes, time slots, materials, and meeting links unlock
                once your tutor profile is approved by academy administration.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : classes.length ? (
        <>
          {/* Workspace metrics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Layers className="size-3.5 text-brand" aria-hidden="true" />
                Cohorts ({cohortsWithLinks} linked)
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {classes.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <CalendarClock
                  className="size-3.5 text-brand"
                  aria-hidden="true"
                />
                Weekly slots
              </p>
              <p className="mt-0.5 text-xl font-bold text-brand">
                {totalSlots}
              </p>
            </div>
            <div className="rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-xs">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <FolderOpen className="size-3.5 text-gold" aria-hidden="true" />
                Materials
              </p>
              <p className="mt-0.5 text-xl font-bold text-foreground">
                {totalMaterials}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {classes.map((classGroup) => (
              <TutorScheduleEditor
                key={classGroup.id}
                classGroup={{
                  id: classGroup.id,
                  title: classGroup.title,
                  programmeTitle: classGroup.programme.title,
                  scheduleNote: classGroup.scheduleNote,
                  durationMinutes: classGroup.durationMinutes,
                  meetingUrl: classGroup.meetingUrl,
                  students: classGroup.enrollments.map((enr) => ({
                    id: enr.student.id,
                    fullName: enr.student.fullName,
                  })),
                  scheduleSlots: classGroup.scheduleSlots.map((slot) => ({
                    id: slot.id,
                    dayOfWeek: slot.dayOfWeek,
                    startMinutes: slot.startMinutes,
                    durationMinutes: slot.durationMinutes,
                    timezone: slot.timezone,
                    topicLabel: slot.topicLabel,
                    studentName: slot.student?.fullName ?? null,
                  })),
                  materials: classGroup.materials.map((m) => ({
                    id: m.id,
                    title: m.title,
                    mimeType: m.mimeType,
                    sizeBytes: m.sizeBytes,
                    scheduleSlotId: m.scheduleSlotId,
                  })),
                }}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="No active classes assigned"
          description="When the academy assigns cohorts to your profile, you can set their schedule notes, time slots, materials, and meeting URLs here."
        />
      )}
    </div>
  );
}
