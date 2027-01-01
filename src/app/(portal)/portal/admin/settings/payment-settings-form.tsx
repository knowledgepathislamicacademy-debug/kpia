"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  savePaymentSettingsAction,
  type PaymentSettingsActionState,
} from "./actions";

const INITIAL_STATE: PaymentSettingsActionState = { status: "idle" };

export function PaymentSettingsForm({
  initialValues,
}: {
  initialValues: {
    paystackEnabled: boolean;
    flutterwaveEnabled: boolean;
    manualBankEnabled: boolean;
    paystackConfigured: boolean;
    flutterwaveConfigured: boolean;
  };
}) {
  const handledRef = useRef<PaymentSettingsActionState>(INITIAL_STATE);
  const [state, formAction, pending] = useActionState(
    savePaymentSettingsAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;
    if (state.status === "success") {
      toast.success(state.message ?? "Payment settings updated.");
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not update payment settings.");
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5 text-xs">
          <input
            type="checkbox"
            name="paystackEnabled"
            defaultChecked={initialValues.paystackEnabled}
            disabled={pending}
            className="mt-0.5 size-4 accent-brand"
          />
          <span className="space-y-0.5">
            <span className="block font-semibold text-foreground">Paystack</span>
            <span className="block text-muted-foreground">
              {initialValues.paystackConfigured
                ? "Env key detected"
                : "Needs PAYSTACK_SECRET_KEY"}
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5 text-xs">
          <input
            type="checkbox"
            name="flutterwaveEnabled"
            defaultChecked={initialValues.flutterwaveEnabled}
            disabled={pending}
            className="mt-0.5 size-4 accent-brand"
          />
          <span className="space-y-0.5">
            <span className="block font-semibold text-foreground">
              Flutterwave
            </span>
            <span className="block text-muted-foreground">
              {initialValues.flutterwaveConfigured
                ? "Env key detected"
                : "Needs FLW_SECRET_KEY"}
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-3.5 text-xs">
          <input
            type="checkbox"
            name="manualBankEnabled"
            defaultChecked={initialValues.manualBankEnabled}
            disabled={pending}
            className="mt-0.5 size-4 accent-brand"
          />
          <span className="space-y-0.5">
            <span className="block font-semibold text-foreground">
              Manual bank transfer
            </span>
            <span className="block text-muted-foreground">
              Requires receipt upload
            </span>
          </span>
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
          {pending ? "Saving…" : "Save payment methods"}
        </Button>
      </div>
    </form>
  );
}
