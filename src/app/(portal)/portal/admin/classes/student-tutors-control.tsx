"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import {
  assignStudentTutorAction,
  removeStudentTutorAction,
} from "./placement-actions";
import type { ClassActionState } from "./actions";

const INITIAL_STATE: ClassActionState = { status: "idle" };

export interface StudentTutorAssignmentRow {
  id: string;
  tutorId: string;
  tutorName: string;
  subjectLabel: string | null;
}

export function StudentTutorsControl({
  classGroupId,
  studentId,
  assignments,
  approvedTutors,
}: {
  classGroupId: string;
  studentId: string;
  assignments: StudentTutorAssignmentRow[];
  approvedTutors: Array<{ id: string; fullName: string }>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const handledAssign = useRef<ClassActionState>(INITIAL_STATE);
  const handledRemove = useRef<ClassActionState>(INITIAL_STATE);

  const [assignState, assignAction, assigning] = useActionState(
    assignStudentTutorAction,
    INITIAL_STATE,
  );
  const [removeState, removeAction, removing] = useActionState(
    removeStudentTutorAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (assignState === handledAssign.current || assignState.status === "idle")
      return;
    handledAssign.current = assignState;
    if (assignState.status === "success") {
      toast.success(assignState.message ?? "Tutor assigned.");
      formRef.current?.reset();
    } else if (assignState.status === "error") {
      toast.error(assignState.message ?? "Could not assign tutor.");
    }
  }, [assignState]);

  useEffect(() => {
    if (removeState === handledRemove.current || removeState.status === "idle")
      return;
    handledRemove.current = removeState;
    if (removeState.status === "success") {
      toast.success(removeState.message ?? "Tutor removed.");
    } else if (removeState.status === "error") {
      toast.error(removeState.message ?? "Could not remove tutor.");
    }
  }, [removeState]);

  const assignedTutorIds = new Set(assignments.map((a) => a.tutorId));
  const availableTutors = approvedTutors.filter(
    (t) => !assignedTutorIds.has(t.id),
  );

  return (
    <div className="mt-2 space-y-2 border-t border-border/60 pt-2">
      <div className="flex flex-wrap gap-1.5">
        {assignments.length ? (
          assignments.map((a) => (
            <form key={a.id} action={removeAction} className="inline-flex">
              <input type="hidden" name="assignmentId" value={a.id} />
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                <span>{a.tutorName}</span>
                {a.subjectLabel ? (
                  <span className="text-muted-foreground">
                    · {a.subjectLabel}
                  </span>
                ) : null}
                <button
                  type="submit"
                  disabled={removing}
                  aria-label={`Remove ${a.tutorName}`}
                  className="ml-0.5 rounded-full text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </span>
            </form>
          ))
        ) : (
          <span className="text-[11px] text-muted-foreground">
            No extra tutors assigned yet.
          </span>
        )}
      </div>

      {availableTutors.length ? (
        <form
          ref={formRef}
          action={assignAction}
          className="flex flex-wrap items-center gap-1.5"
        >
          <input type="hidden" name="classGroupId" value={classGroupId} />
          <input type="hidden" name="studentId" value={studentId} />
          <select
            name="tutorId"
            required
            disabled={assigning}
            defaultValue=""
            className="h-7 rounded-lg border border-input bg-background px-2 text-[11px] text-foreground"
          >
            <option value="" disabled>
              + Add tutor
            </option>
            {availableTutors.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName}
              </option>
            ))}
          </select>
          <input
            name="subjectLabel"
            maxLength={80}
            disabled={assigning}
            placeholder="Subject (optional)"
            className="h-7 w-32 rounded-lg border border-input bg-background px-2 text-[11px] text-foreground"
          />
          <button
            type="submit"
            disabled={assigning}
            className="inline-flex h-7 items-center gap-1 rounded-lg bg-brand px-2.5 text-[11px] font-semibold text-brand-foreground hover:bg-brand/90 disabled:opacity-50"
          >
            <Plus className="size-3" aria-hidden="true" />
            {assigning ? "Adding…" : "Add"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
