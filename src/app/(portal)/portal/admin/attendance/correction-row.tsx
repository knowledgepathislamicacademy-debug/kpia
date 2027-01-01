"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ATTENDANCE_STATUSES } from "@/lib/attendance/validation";
import {
  adminCorrectAttendanceAction,
  type AttendanceActionState,
} from "@/app/(portal)/portal/tutor/attendance-actions";

const INITIAL_STATE: AttendanceActionState = { status: "idle" };

const STATUS_STYLE_MAP: Record<string, string> = {
  PRESENT: "border-brand/40 bg-brand/5 text-brand",
  LATE: "border-gold/50 bg-gold/10 text-foreground",
  ABSENT: "border-destructive/40 bg-destructive/5 text-destructive",
  EXCUSED: "border-border bg-muted/60 text-foreground",
};

export function AdminAttendanceCorrectionRow({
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
  currentStatus: string;
  currentNotes?: string | null;
}) {
  const router = useRouter();
  const handledRef = useRef<AttendanceActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    adminCorrectAttendanceAction,
    INITIAL_STATE,
  );

  const [status, setStatus] = useState(currentStatus);
  const [notes, setNotes] = useState(currentNotes ?? "");
  const [reason, setReason] = useState("");

  useEffect(() => {
    setStatus(currentStatus);
    setNotes(currentNotes ?? "");
    setReason("");
  }, [sessionDate, currentStatus, currentNotes]);

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Attendance corrected.");
      setReason("");
      router.refresh();
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not correct attendance.");
    }
  }, [state, router]);

  const hasEntryChange =
    status !== currentStatus ||
    notes.trim() !== (currentNotes ?? "").trim();
  const canSubmit = hasEntryChange && reason.trim().length >= 3;

  return (
    <form
      action={formAction}
      className="grid gap-2.5 rounded-xl border border-border/70 bg-background/70 p-3 lg:grid-cols-[minmax(0,1fr)_125px_minmax(0,1fr)_minmax(0,1.2fr)_auto] lg:items-center"
    >
      <input type="hidden" name="classGroupId" value={classGroupId} />
      <input type="hidden" name="studentId" value={studentId} />
      <input type="hidden" name="sessionDate" value={sessionDate} />

      <p className="truncate text-xs font-semibold text-foreground">
        {studentName}
      </p>

      <select
        name="status"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        disabled={pending}
        aria-label={`Attendance status for ${studentName}`}
        className={`h-9 rounded-lg border px-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          STATUS_STYLE_MAP[status] ??
          "border-input bg-background text-foreground"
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
        placeholder="Notes"
        aria-label={`Attendance notes for ${studentName}`}
        className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <input
        name="reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        disabled={pending}
        required
        placeholder="Correction reason (required for audit)"
        aria-label={`Correction reason for ${studentName}`}
        className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <Button
        type="submit"
        size="sm"
        disabled={pending || !canSubmit}
        className="h-9 bg-brand px-3.5 text-xs text-brand-foreground hover:bg-brand/90"
      >
        {pending ? "Saving…" : "Correct"}
      </Button>
    </form>
  );
}
