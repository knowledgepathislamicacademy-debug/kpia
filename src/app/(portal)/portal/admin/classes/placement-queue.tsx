"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  overridePlaceEnrollmentAction,
  unplaceEnrollmentAction,
} from "./placement-actions";
import type { ClassActionState } from "./actions";

const INITIAL_STATE: ClassActionState = { status: "idle" };

function ManualPlacementForm({
  enrollmentId,
  activeClasses,
}: {
  enrollmentId: string;
  activeClasses: Array<{
    id: string;
    title: string;
    programmeTitle: string;
    tutorName: string;
  }>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const handledRef = useRef<ClassActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    overridePlaceEnrollmentAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Student placed.");
      formRef.current?.reset();
    } else if (state.status === "error") {
      toast.error(state.message ?? "Placement failed.");
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="grid gap-2.5 rounded-xl bg-muted/40 p-3 sm:grid-cols-[1.2fr_1.3fr_auto] sm:items-end"
    >
      <input type="hidden" name="enrollmentId" value={enrollmentId} />

      <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
        Target cohort &amp; tutor
        <select
          name="classGroupId"
          required
          disabled={pending || !activeClasses.length}
          defaultValue=""
          className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>
            Select cohort
          </option>
          {activeClasses.map((cls) => (
            <option key={cls.id} value={cls.id}>
              {cls.title} · {cls.tutorName} ({cls.programmeTitle})
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
        Placement note / reason (audited)
        <input
          name="overrideReason"
          required
          disabled={pending || !activeClasses.length}
          placeholder="e.g. Placed in evening Hifz batch"
          className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <Button
        type="submit"
        size="sm"
        disabled={pending || !activeClasses.length}
        className="h-9 px-3 text-xs"
      >
        {pending ? "Placing…" : "Place student"}
      </Button>
    </form>
  );
}

export function RemoveFromCohortButton({
  enrollmentId,
  studentName,
}: {
  enrollmentId: string;
  studentName: string;
}) {
  const handledRef = useRef<ClassActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    unplaceEnrollmentAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Student removed from cohort.");
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not remove student.");
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="enrollmentId" value={enrollmentId} />
      <Button
        type="submit"
        variant="ghost"
        size="sm"
        disabled={pending}
        aria-label={`Remove ${studentName} from cohort`}
        className="h-7 gap-1 px-2 text-[11px] text-muted-foreground hover:text-destructive"
      >
        <UserMinus className="size-3" aria-hidden="true" />
        {pending ? "Removing…" : "Remove"}
      </Button>
    </form>
  );
}

export function PlacementQueueList({
  pendingEnrollments,
  activeClasses,
}: {
  pendingEnrollments: Array<{
    id: string;
    levelNote: string | null;
    studentName: string;
    studentEmail: string;
    programmeTitle: string;
  }>;
  activeClasses: Array<{
    id: string;
    title: string;
    programmeTitle: string;
    tutorName: string;
  }>;
}) {
  if (!pendingEnrollments.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No students are currently waiting for placement.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {pendingEnrollments.map((item) => (
        <li
          key={item.id}
          className="space-y-3 rounded-2xl border border-border/80 bg-background/60 p-4"
        >
          <div>
            <p className="text-sm font-bold text-foreground">
              {item.studentName}{" "}
              <span className="font-normal text-xs text-muted-foreground">
                · {item.studentEmail}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              {item.programmeTitle}
              {item.levelNote ? ` · Level: ${item.levelNote}` : ""}
            </p>
          </div>

          <ManualPlacementForm
            enrollmentId={item.id}
            activeClasses={activeClasses}
          />
        </li>
      ))}
    </ul>
  );
}
