"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  createTutorHandoverAction,
  type HandoverActionState,
} from "./handover-actions";

const INITIAL_STATE: HandoverActionState = { status: "idle" };

export function CreateTutorHandoverForm({
  classGroupId,
  classTitle,
}: {
  classGroupId: string;
  classTitle: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    createTutorHandoverAction,
    INITIAL_STATE,
  );

  const seenRef = useRef<HandoverActionState>(INITIAL_STATE);

  useEffect(() => {
    if (state === seenRef.current || state.status === "idle") return;
    seenRef.current = state;
    if (state.status === "error") {
      toast.error(state.message ?? "Could not save handover.");
    } else if (state.status === "success") {
      toast.success(state.message ?? "Handover logged.");
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-3 rounded-xl border border-border/70 bg-muted/25 p-3.5 text-xs"
    >
      <input type="hidden" name="classGroupId" value={classGroupId} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-foreground">
          Log handover · {classTitle}
        </p>
        <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground ring-1 ring-border/70">
          Append-only
        </span>
      </div>

      <input
        name="milestone"
        required
        maxLength={120}
        placeholder="Milestone (e.g. Juz Amma revision complete)"
        className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
      />

      <textarea
        name="summary"
        required
        rows={2}
        maxLength={1000}
        placeholder="Cohort progress summary, attendance notes, or blockers..."
        className="w-full rounded-lg border border-input bg-background p-2.5 text-xs text-foreground"
      />

      <input
        name="nextSteps"
        required
        maxLength={600}
        placeholder="Next steps for incoming tutor"
        className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
      />

      <Button type="submit" size="sm" disabled={isPending} className="text-xs">
        {isPending ? "Saving…" : "Append handover"}
      </Button>
    </form>
  );
}
