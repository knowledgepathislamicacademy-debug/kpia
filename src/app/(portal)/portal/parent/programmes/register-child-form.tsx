"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  registerLinkedChildAction,
  type ParentProgrammeActionState,
} from "@/app/(portal)/portal/parent/programmes/actions";

export interface LinkedChildOption {
  id: string;
  fullName: string;
}

export interface ActiveProgrammeOption {
  id: string;
  slug: string;
  title: string;
  category: string;
  isSeasonal: boolean;
}

const INITIAL_STATE: ParentProgrammeActionState = { status: "idle" };

export function RegisterLinkedChildForm({
  childrenOptions,
  programmes,
}: {
  childrenOptions: LinkedChildOption[];
  programmes: ActiveProgrammeOption[];
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    programmes[0] ? [programmes[0].id] : [],
  );
  const handledRef = useRef<ParentProgrammeActionState>(INITIAL_STATE);

  const [state, formAction, pending] = useActionState(
    registerLinkedChildAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") {
      return;
    }
    handledRef.current = state;

    if (state.status === "success") {
      toast.success(state.message ?? "Registrations submitted.");
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not submit registrations.");
    }
  }, [state, router]);

  const toggleProgramme = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  if (childrenOptions.length === 0) {
    return (
      <div className="rounded-xl border border-border/80 bg-background p-4 text-sm text-muted-foreground">
        Link a verified student account under{" "}
        <Link
          href="/portal/parent/children"
          className="font-semibold text-brand underline-offset-4 hover:underline"
        >
          My children
        </Link>{" "}
        first before submitting programme registrations for your child.
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2">
          Linked child
          <select
            name="studentId"
            required
            disabled={pending}
            defaultValue={childrenOptions[0]?.id ?? ""}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {childrenOptions.map((child) => (
              <option key={child.id} value={child.id}>
                {child.fullName}
              </option>
            ))}
          </select>
        </label>

        <div className="space-y-2 sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Select programmes or cohorts ({selectedIds.length} selected)
            </span>
            {selectedIds.length > 0 ? (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs font-semibold text-brand hover:underline"
              >
                Clear selection
              </button>
            ) : null}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {programmes.map((prog) => {
              const checked = selectedIds.includes(prog.id);
              return (
                <label
                  key={prog.id}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors ${
                    checked
                      ? "border-brand bg-brand/5 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-brand/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    name="programmeIds"
                    value={prog.id}
                    checked={checked}
                    disabled={pending}
                    onChange={() => toggleProgramme(prog.id)}
                    className="sr-only"
                  />
                  {checked ? (
                    <CheckSquare
                      className="mt-0.5 size-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">
                      {prog.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {prog.category}
                      {prog.isSeasonal ? " · Seasonal" : ""}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Current reading / learning level (optional)
          <input
            name="learningLevel"
            disabled={pending}
            placeholder="e.g. Beginner, Juz Amma, Intermediate"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Preferred schedule or notes (optional)
          <input
            name="notes"
            disabled={pending}
            placeholder="e.g. Weekday evenings WAT"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={pending || selectedIds.length === 0}
          className="h-10 w-full sm:w-auto"
        >
          {pending
            ? "Submitting…"
            : `Submit ${selectedIds.length || ""} ${
                selectedIds.length === 1 ? "registration" : "registrations"
              }`}
        </Button>
      </div>
    </form>
  );
}
