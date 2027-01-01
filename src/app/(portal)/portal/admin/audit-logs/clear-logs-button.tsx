"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Trash2 } from "lucide-react";
import {
  clearAdminAuditLogsAction,
  type AuditLogActionState,
} from "@/app/(portal)/portal/admin/audit-logs/actions";

const INITIAL_STATE: AuditLogActionState = { status: "idle" };

export function ClearLogsButton({ disabled }: { disabled?: boolean }) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const lastStateRef = useRef<AuditLogActionState | null>(null);

  const [state, action, pending] = useActionState(
    clearAdminAuditLogsAction,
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
        disabled={disabled || pending}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-destructive transition-colors hover:border-destructive/40 hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        <span>Clear logs</span>
      </button>
    );
  }

  return (
    <form action={action} className="inline-flex items-center gap-1.5">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-9 items-center gap-1 rounded-full bg-destructive px-3.5 text-xs font-semibold text-white hover:bg-destructive/90 disabled:opacity-60"
      >
        <Check className="size-3.5" aria-hidden="true" />
        <span>{pending ? "Clearing…" : "Confirm clear"}</span>
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="inline-flex h-9 items-center rounded-full border border-border bg-card px-3 text-xs text-muted-foreground hover:bg-muted"
      >
        Cancel
      </button>
    </form>
  );
}
