"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { PaymentState } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import {
  updateLearnerBundleFeeAction,
  type RegistrationActionState,
} from "@/app/(portal)/portal/admin/registrations/actions";

const INITIAL_STATE: RegistrationActionState = { status: "idle" };

interface BundleFeeFormProps {
  studentName: string;
  applicantEmail: string;
  studentProfileId?: string | null;
  applicantProfileId?: string | null;
  currentPaymentState: PaymentState;
  currentAmountNaira?: number | null;
}

export function BundleFeeForm({
  studentName,
  applicantEmail,
  studentProfileId,
  applicantProfileId,
  currentPaymentState,
  currentAmountNaira,
}: BundleFeeFormProps) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const handledRef = useRef<RegistrationActionState>(INITIAL_STATE);

  const [state, formAction, pending] = useActionState(
    updateLearnerBundleFeeAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") {
      return;
    }
    handledRef.current = state;

    if (state.status === "success") {
      toast.success(state.message ?? "Bundle fee updated.");
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not save bundle fee.");
    }
  }, [state, router]);

  return (
    <form
      action={formAction}
      className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-2.5"
    >
      <input type="hidden" name="studentName" value={studentName} />
      <input type="hidden" name="applicantEmail" value={applicantEmail} />
      <input
        type="hidden"
        name="studentProfileId"
        value={studentProfileId ?? ""}
      />
      <input
        type="hidden"
        name="applicantProfileId"
        value={applicantProfileId ?? ""}
      />

      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        Bundle fee:
      </span>

      <input
        name="amountNaira"
        type="number"
        min={0}
        step="any"
        required
        disabled={pending}
        defaultValue={
          currentAmountNaira !== undefined && currentAmountNaira !== null
            ? String(currentAmountNaira)
            : ""
        }
        placeholder="Total (₦)"
        aria-label={`Total bundle fee in Naira for ${studentName}`}
        className="h-8 w-28 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      <select
        name="paymentState"
        defaultValue={currentPaymentState}
        disabled={pending}
        aria-label={`Overall payment state for ${studentName}`}
        className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="UNPAID">Unpaid</option>
        <option value="PENDING_VERIFICATION">Pending verification</option>
        <option value="PAID">Paid</option>
        <option value="WAIVED">Waived</option>
      </select>

      <Button
        type="submit"
        size="sm"
        disabled={pending}
        className="h-8 px-3 text-xs"
      >
        {pending ? "Saving…" : "Save total fee"}
      </Button>
    </form>
  );
}
