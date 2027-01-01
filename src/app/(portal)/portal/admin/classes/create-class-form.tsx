"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createClassGroupAction,
  deleteClassGroupAction,
  toggleClassGroupStatusAction,
  updateClassGroupAction,
  type ClassActionState,
} from "./actions";

const INITIAL_STATE: ClassActionState = { status: "idle" };

export function CreateClassForm({
  programmes,
  approvedTutors,
}: {
  programmes: Array<{ id: string; title: string; category: string }>;
  approvedTutors: Array<{ id: string; fullName: string }>;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const handledRef = useRef<ClassActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    createClassGroupAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;

    if (state.status === "success") {
      toast.success(state.message ?? "Class created.");
      formRef.current?.reset();
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not create class.");
    }
  }, [state]);

  const canSubmit = programmes.length > 0 && approvedTutors.length > 0;

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Class / cohort title
        <input
          name="title"
          required
          disabled={pending || !canSubmit}
          placeholder="e.g. Hifz Cohort A (Evenings)"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Programme
        <select
          name="programmeId"
          required
          disabled={pending || !programmes.length}
          defaultValue=""
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>
            Select a programme
          </option>
          {programmes.map((programme) => (
            <option key={programme.id} value={programme.id}>
              {programme.title} ({programme.category})
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Lead approved tutor
        <select
          name="tutorId"
          required
          disabled={pending || !approvedTutors.length}
          defaultValue=""
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>
            Select an approved tutor
          </option>
          {approvedTutors.map((tutor) => (
            <option key={tutor.id} value={tutor.id}>
              {tutor.fullName}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Schedule note (optional)
        <input
          name="scheduleNote"
          disabled={pending || !canSubmit}
          placeholder="e.g. Mon / Wed · 5:00 PM WAT"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
        <p className="text-xs text-muted-foreground">
          {approvedTutors.length === 0
            ? "Approve at least one verified tutor before creating a class."
            : programmes.length === 0
              ? "Add an active programme before creating a class."
              : "Only approved, active, email-verified tutors appear here. Additional tutors can be added per student after placement."}
        </p>

        <Button
          type="submit"
          disabled={pending || !canSubmit}
          className="h-10 px-5"
        >
          {pending ? "Creating…" : "Create class"}
        </Button>
      </div>
    </form>
  );
}

export function EditCohortPanel({
  classGroup,
  programmes,
  approvedTutors,
}: {
  classGroup: {
    id: string;
    title: string;
    programmeId: string;
    tutorId: string;
    scheduleNote: string | null;
  };
  programmes: Array<{ id: string; title: string; category: string }>;
  approvedTutors: Array<{ id: string; fullName: string }>;
}) {
  const [open, setOpen] = useState(false);
  const handledRef = useRef<ClassActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    updateClassGroupAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Cohort updated.");
      setOpen(false);
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not update cohort.");
    }
  }, [state]);

  if (!open) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8 gap-1.5 text-xs"
      >
        <Pencil className="size-3" aria-hidden="true" />
        Edit
      </Button>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-xl border border-border bg-card p-3.5"
    >
      <input type="hidden" name="classGroupId" value={classGroup.id} />
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
          Title
          <input
            name="title"
            required
            defaultValue={classGroup.title}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
          />
        </label>
        <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
          Programme (changing resets placements)
          <select
            name="programmeId"
            defaultValue={classGroup.programmeId}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
          >
            {programmes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
          Lead tutor
          <select
            name="tutorId"
            defaultValue={classGroup.tutorId}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
          >
            {approvedTutors.map((t) => (
              <option key={t.id} value={t.id}>
                {t.fullName}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground">
          Schedule note
          <input
            name="scheduleNote"
            defaultValue={classGroup.scheduleNote ?? ""}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
          />
        </label>
        <label className="grid gap-1 text-[11px] font-semibold text-muted-foreground sm:col-span-2">
          Handover note (if lead tutor changed)
          <input
            name="handoverReason"
            placeholder="Optional handover note"
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          name="resetPlacements"
          value="true"
          className="size-3.5 rounded border-input"
        />
        Reset all placements in this cohort back to pending queue on save
      </label>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={() => setOpen(false)}
          className="h-8 text-xs"
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={pending} className="h-8 text-xs">
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

export function DeleteCohortButton({
  classGroupId,
  title,
}: {
  classGroupId: string;
  title: string;
}) {
  const handledRef = useRef<ClassActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    deleteClassGroupAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Cohort deleted.");
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not delete cohort.");
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="classGroupId" value={classGroupId} />
      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={pending}
        aria-label={`Delete ${title}`}
        className="h-8 gap-1 text-xs text-destructive hover:border-destructive/50 hover:text-destructive"
      >
        <Trash2 className="size-3" aria-hidden="true" />
        {pending ? "Deleting…" : "Delete"}
      </Button>
    </form>
  );
}

export function ToggleClassStatusButton({
  classGroupId,
  isActive,
  title,
}: {
  classGroupId: string;
  isActive: boolean;
  title: string;
}) {
  const handledRef = useRef<ClassActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    toggleClassGroupStatusAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;

    if (state.status === "success") {
      toast.success(state.message ?? "Class updated.");
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not update class.");
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="classGroupId" value={classGroupId} />
      <input type="hidden" name="isActive" value={String(!isActive)} />
      <Button
        type="submit"
        variant="outline"
        size="sm"
        disabled={pending}
        aria-label={`${isActive ? "Archive" : "Activate"} ${title}`}
        className="h-8 text-xs"
      >
        {pending ? "Saving…" : isActive ? "Archive" : "Activate"}
      </Button>
    </form>
  );
}
