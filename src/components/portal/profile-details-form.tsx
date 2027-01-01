"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  updateParentProfileAction,
  type ParentProfileActionState,
} from "@/app/(portal)/portal/parent/profile/actions";

const INITIAL_STATE: ParentProfileActionState = { status: "idle" };

const TIMEZONE_OPTIONS = [
  { value: "Africa/Lagos", label: "Africa/Lagos (WAT, UTC+1)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST)" },
  { value: "America/New_York", label: "America/New_York (ET)" },
  { value: "Asia/Riyadh", label: "Asia/Riyadh (AST, UTC+3)" },
];

export function ProfileDetailsForm({
  initialValues,
  action = updateParentProfileAction,
}: {
  initialValues: {
    fullName: string;
    phone: string;
    timezone: string;
  };
  action?: (
    previous: ParentProfileActionState,
    formData: FormData,
  ) => Promise<ParentProfileActionState>;
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const lastStateRef = useRef<ParentProfileActionState | null>(null);

  const [state, formAction, pending] = useActionState(action, INITIAL_STATE);

  useEffect(() => {
    if (
      state.status === "idle" ||
      !state.message ||
      lastStateRef.current === state
    ) {
      return;
    }
    lastStateRef.current = state;

    if (state.status === "success") {
      toast.success(state.message);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message);
    }
  }, [state, router]);

  const hasCustomTimezone =
    initialValues.timezone &&
    !TIMEZONE_OPTIONS.some((o) => o.value === initialValues.timezone);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Full name
          <input
            name="fullName"
            type="text"
            required
            defaultValue={initialValues.fullName}
            disabled={pending}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Phone number
          <input
            name="phone"
            type="tel"
            defaultValue={initialValues.phone}
            disabled={pending}
            placeholder="08012345678"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2">
          Preferred timezone
          <select
            name="timezone"
            defaultValue={initialValues.timezone || "Africa/Lagos"}
            disabled={pending}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {hasCustomTimezone ? (
              <option value={initialValues.timezone}>
                {initialValues.timezone}
              </option>
            ) : null}
            {TIMEZONE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div aria-live="polite" className="text-xs">
          {state.status !== "idle" ? (
            <p
              role={state.status === "error" ? "alert" : "status"}
              className={
                state.status === "error"
                  ? "font-medium text-destructive"
                  : "font-medium text-brand"
              }
            >
              {state.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={pending} className="h-10">
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
