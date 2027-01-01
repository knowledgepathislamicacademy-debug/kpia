"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  saveAcademyBankAccountAction,
  type BankAccountActionState,
} from "./actions";

const INITIAL_STATE: BankAccountActionState = { status: "idle" };

export function AcademyBankAccountForm({
  initialValues,
}: {
  initialValues: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    instructions: string;
  };
}) {
  const handledRef = useRef<BankAccountActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    saveAcademyBankAccountAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Bank details updated.");
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not save bank details.");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Bank name
          <input
            name="bankName"
            type="text"
            required
            defaultValue={initialValues.bankName}
            disabled={pending}
            placeholder="e.g. Guaranty Trust Bank"
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Account number
          <input
            name="accountNumber"
            type="text"
            required
            defaultValue={initialValues.accountNumber}
            disabled={pending}
            placeholder="e.g. 0123456789"
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2">
          Account name
          <input
            name="accountName"
            type="text"
            required
            defaultValue={initialValues.accountName}
            disabled={pending}
            placeholder="e.g. Knowledge Path Islamic Academy"
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2">
          Transfer instructions (optional)
          <textarea
            name="instructions"
            rows={3}
            maxLength={500}
            defaultValue={initialValues.instructions}
            disabled={pending}
            placeholder="Include invoice reference in transfer narration, then upload your receipt."
            className="rounded-xl border border-input bg-background p-3 text-sm font-normal text-foreground"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="text-xs">
          {state.status !== "idle" && state.message ? (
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
          {pending ? "Saving…" : "Save bank account"}
        </Button>
      </div>
    </form>
  );
}
