"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  linkParentStudentAction,
  unlinkParentStudentAction,
  type ParentLinkActionState,
} from "@/app/(portal)/portal/parent/children/actions";

const INITIAL_STATE: ParentLinkActionState = { status: "idle" };

export function LinkChildForm() {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [formKey, setFormKey] = useState(0);
  const lastStateRef = useRef<ParentLinkActionState | null>(null);

  const [state, formAction, pending] = useActionState(
    linkParentStudentAction,
    INITIAL_STATE,
  );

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
      setFormKey((prev) => prev + 1);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message);
    }
  }, [state, router]);

  return (
    <form
      key={formKey}
      action={formAction}
      className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
    >
      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Child&apos;s verified student email address
        <input
          name="studentEmail"
          type="email"
          required
          placeholder="student@example.com"
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <Button type="submit" disabled={pending} className="h-10">
        {pending ? "Linking…" : "Link child account"}
      </Button>

      <div aria-live="polite" className="text-xs sm:col-span-2">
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
    </form>
  );
}

export function UnlinkChildButton({
  linkId,
  studentName,
}: {
  linkId: string;
  studentName: string;
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const lastStateRef = useRef<ParentLinkActionState | null>(null);

  const [state, formAction, pending] = useActionState(
    unlinkParentStudentAction,
    INITIAL_STATE,
  );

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
      setConfirming(false);
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message);
      setConfirming(false);
    }
  }, [state, router]);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={pending}
        aria-label={`Unlink ${studentName}`}
        className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Unlink
      </button>
    );
  }

  return (
    <form action={formAction} className="inline-flex items-center gap-1.5">
      <input type="hidden" name="linkId" value={linkId} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-8 items-center gap-1 rounded-lg bg-destructive px-2.5 text-xs font-semibold text-white hover:bg-destructive/90 disabled:opacity-60"
      >
        <Check className="size-3.5" aria-hidden="true" />
        <span>{pending ? "Removing…" : "Confirm"}</span>
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-xs text-muted-foreground hover:bg-muted"
      >
        Cancel
      </button>
    </form>
  );
}
