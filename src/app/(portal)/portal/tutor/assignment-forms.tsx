"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createAssignmentAction,
  gradeSubmissionAction,
  submitTextAssignmentAction,
  type AssignmentActionState,
} from "./assignment-actions";

const INITIAL_STATE: AssignmentActionState = { status: "idle" };

function useActionToast(
  state: AssignmentActionState,
  onSuccess?: () => void,
) {
  const seenRef = useRef<AssignmentActionState>(INITIAL_STATE);
  useEffect(() => {
    if (state === seenRef.current || state.status === "idle") return;
    seenRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Saved.");
      onSuccess?.();
    } else if (state.status === "error") {
      toast.error(state.message ?? "Action failed.");
    }
  }, [state, onSuccess]);
}

export function CreateAssignmentForm({
  classes,
}: {
  classes: Array<{ id: string; title: string; programme: { title: string } }>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    createAssignmentAction,
    INITIAL_STATE,
  );
  useActionToast(state, () => formRef.current?.reset());

  return (
    <form
      ref={formRef}
      action={formAction}
      className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
    >
      <label className="grid gap-1 text-xs font-semibold text-muted-foreground sm:col-span-2">
        Cohort
        <select
          name="classGroupId"
          required
          className="h-10 rounded-xl border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Select cohort…</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} · {c.programme.title}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
        Due date
        <input
          type="date"
          name="dueDate"
          required
          className="h-10 rounded-xl border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
        Cutoff time (WAT)
        <input
          type="time"
          name="dueTime"
          required
          defaultValue="23:59"
          className="h-10 rounded-xl border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1 text-xs font-semibold text-muted-foreground sm:col-span-2 lg:col-span-4">
        Title
        <input
          name="title"
          required
          placeholder="e.g. Surah Al-Mulk recitation review / Week 2 notes"
          className="h-10 rounded-xl border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1 text-xs font-semibold text-muted-foreground sm:col-span-2 lg:col-span-4">
        Instructions
        <textarea
          name="instructions"
          required
          rows={3}
          placeholder="Clear guidance, expected format, and grading criteria..."
          className="rounded-xl border border-input bg-background p-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2 lg:col-span-4">
        <p className="text-[11px] text-muted-foreground">
          Due date and WAT cutoff time are required (Africa/Lagos, UTC+1).
        </p>
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          className="h-9 bg-brand px-4 text-xs text-brand-foreground hover:bg-brand/90"
        >
          {pending ? "Publishing…" : "Create assignment"}
        </Button>
      </div>
    </form>
  );
}

export function GradeSubmissionForm({
  submissionId,
  currentFeedback,
}: {
  submissionId: string;
  currentFeedback: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    gradeSubmissionAction,
    INITIAL_STATE,
  );
  useActionToast(state);

  return (
    <form action={formAction} className="mt-2 flex flex-col gap-2 sm:flex-row">
      <input type="hidden" name="submissionId" value={submissionId} />
      <input
        name="feedbackText"
        required
        defaultValue={currentFeedback ?? ""}
        placeholder="Write feedback for learner..."
        className="h-9 flex-1 rounded-xl border border-input bg-background px-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button
        type="submit"
        size="sm"
        disabled={pending}
        className="h-9 rounded-xl px-3.5 text-xs"
      >
        {pending ? "Saving…" : "Save feedback"}
      </Button>
    </form>
  );
}

export function StudentTextSubmissionForm({
  assignmentId,
}: {
  assignmentId: string;
}) {
  const [state, formAction, pending] = useActionState(
    submitTextAssignmentAction,
    INITIAL_STATE,
  );
  useActionToast(state);

  return (
    <form action={formAction} className="mt-3 space-y-2">
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <textarea
        name="textContent"
        required
        rows={3}
        placeholder="Write your response here..."
        className="w-full rounded-xl border border-input bg-background p-3 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button type="submit" size="sm" disabled={pending} className="text-xs">
        {pending ? "Submitting…" : "Submit text"}
      </Button>
    </form>
  );
}
