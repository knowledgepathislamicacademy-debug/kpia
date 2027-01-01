"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type {
  PaymentState,
  RegistrationStatus,
} from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import {
  reviewRegistrationAction,
  type RegistrationActionState,
} from "@/app/(portal)/portal/admin/registrations/actions";

const INITIAL_STATE: RegistrationActionState = { status: "idle" };

export interface AdminRegistrationItem {
  id: string;
  studentProfileId?: string | null;
  applicantProfileId?: string | null;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  studentName: string;
  learningLevel: string | null;
  notes: string | null;
  status: RegistrationStatus;
  paymentState: PaymentState;
  reviewNote: string | null;
  createdAt: Date;
  programme: {
    id: string;
    title: string;
    slug: string;
    category: string;
  };
  reviewedBy: {
    fullName: string;
  } | null;
}

export function RegistrationReviewRow({
  registration,
}: {
  registration: AdminRegistrationItem;
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const handledRef = useRef<RegistrationActionState>(INITIAL_STATE);

  const [state, formAction, pending] = useActionState(
    reviewRegistrationAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") {
      return;
    }
    handledRef.current = state;

    if (state.status === "success") {
      toast.success(state.message ?? "Registration updated.");
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not update registration.");
    }
  }, [state, router]);

  const formId = `reg-review-form-${registration.id}`;
  const isApproved = registration.status === "APPROVED";

  return (
    <tr className="block border-b border-border/70 bg-card p-3.5 last:border-b-0 lg:table-row lg:p-0 lg:transition-colors lg:hover:bg-muted/20 motion-reduce:transition-none">
      {/* Programme & Approval */}
      <td className="block align-top lg:table-cell lg:px-5 lg:py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            {registration.programme.title}
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {registration.programme.category}
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
          <span
            className={`rounded-full px-2 py-0.5 font-semibold ${
              isApproved
                ? "bg-brand/15 text-brand"
                : "bg-accent text-accent-foreground"
            }`}
          >
            {registration.status.replaceAll("_", " ")}
          </span>
        </div>
      </td>

      {/* Review Decision */}
      <td className="mt-3 block align-top lg:mt-0 lg:table-cell lg:px-4 lg:py-3.5">
        <label className="grid gap-1 text-xs font-semibold text-muted-foreground lg:block">
          <span className="lg:sr-only">Review decision</span>
          <select
            form={formId}
            name="status"
            defaultValue={registration.status}
            disabled={pending}
            aria-label={`Review decision for ${registration.studentName} in ${registration.programme.title}`}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-40"
          >
            <option value="PENDING_REVIEW">Pending review</option>
            <option value="APPROVED">Approved</option>
            <option value="WAITLISTED">Waitlisted</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
      </td>

      {/* Note & Update */}
      <td className="mt-3 block align-top lg:mt-0 lg:table-cell lg:px-5 lg:py-3.5 lg:text-right">
        <form id={formId} action={formAction} className="hidden">
          <input type="hidden" name="registrationId" value={registration.id} />
        </form>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:justify-end">
          <input
            form={formId}
            name="reviewNote"
            defaultValue={registration.reviewNote ?? ""}
            disabled={pending}
            placeholder="Placement or follow-up note"
            aria-label={`Reviewer note for ${registration.studentName} in ${registration.programme.title}`}
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52"
          />
          <Button
            type="submit"
            form={formId}
            size="sm"
            disabled={pending}
            className="h-9 shrink-0"
          >
            {pending ? "Saving…" : "Update"}
          </Button>
        </div>
      </td>
    </tr>
  );
}
