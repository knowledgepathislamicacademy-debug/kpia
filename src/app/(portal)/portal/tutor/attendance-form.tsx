"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ATTENDANCE_STATUSES } from "@/lib/attendance/validation";
import {
  markTutorAttendanceAction,
  type AttendanceActionState,
} from "./attendance-actions";

const INITIAL_STATE: AttendanceActionState = { status: "idle" };

const STATUS_STYLE_MAP: Record<string, string> = {
  PRESENT: "border-brand/40 bg-brand/5 text-brand",
  LATE: "border-gold/50 bg-gold/10 text-foreground",
  ABSENT: "border-destructive/40 bg-destructive/5 text-destructive",
  EXCUSED: "border-border bg-muted/60 text-foreground",
};

export function TutorAttendanceRowForm({
  classGroupId,
  studentId,
  studentName,
  sessionDate,
  currentStatus,
  currentNotes,
}: {
  classGroupId: string;
  studentId: string;
  studentName: string;
  sessionDate: string;
  currentStatus?: string;
  currentNotes?: string | null;
}) {
  const router = useRouter();
  const handledRef = useRef<AttendanceActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    markTutorAttendanceAction,
    INITIAL_STATE,
  );

  const [status, setStatus] = useState(currentStatus ?? "PRESENT");
  const [notes, setNotes] = useState(currentNotes ?? "");

  // Keep controlled inputs in sync when the tutor switches session dates
  useEffect(() => {
    setStatus(currentStatus ?? "PRESENT");
    setNotes(currentNotes ?? "");
  }, [sessionDate, currentStatus, currentNotes]);

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Attendance saved.");
      router.refresh();
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not save attendance.");
    }
  }, [state, router]);

  const isSaved = Boolean(currentStatus);
  const isDirty =
    !isSaved ||
    status !== currentStatus ||
    notes.trim() !== (currentNotes ?? "").trim();

  return (
    <form
      action={formAction}
      className="grid gap-2.5 rounded-xl border border-border/70 bg-background/70 p-3 transition-colors hover:border-border sm:grid-cols-[minmax(0,1.25fr)_130px_minmax(0,1fr)_auto] sm:items-center"
    >
      <input type="hidden" name="classGroupId" value={classGroupId} />
      <input type="hidden" name="studentId" value={studentId} />
      <input type="hidden" name="sessionDate" value={sessionDate} />

      <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start">
        <p className="truncate text-xs font-semibold text-foreground">
          {studentName}
        </p>
        {isSaved && !isDirty ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            Saved
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
            <CircleDashed className="size-3" aria-hidden="true" />
            {isSaved ? "Unsaved" : "Unmarked"}
          </span>
        )}
      </div>

      <select
        name="status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        disabled={pending}
        aria-label={`Attendance status for ${studentName}`}
        className={`h-9 rounded-lg border px-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          STATUS_STYLE_MAP[status] ?? "border-input bg-background text-foreground"
        }`}
      >
        {ATTENDANCE_STATUSES.map((s) => (
          <option key={s} value={s} className="bg-background text-foreground">
            {s}
          </option>
        ))}
      </select>

      <input
        name="notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        disabled={pending}
        placeholder="Optional note (e.g. joined 10m late)"
        aria-label={`Attendance notes for ${studentName}`}
        className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <Button
        type="submit"
        size="sm"
        disabled={pending || !isDirty}
        className="h-9 bg-brand px-3.5 text-xs text-brand-foreground hover:bg-brand/90"
      >
        {pending ? "Saving…" : isSaved && !isDirty ? "Saved" : "Save"}
      </Button>
    </form>
  );
}
