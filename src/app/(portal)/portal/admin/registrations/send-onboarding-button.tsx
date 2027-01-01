"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MailCheck, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  sendOnboardingEmailAction,
  type RegistrationActionState,
} from "./actions";

const INITIAL_STATE: RegistrationActionState = { status: "idle" };

export function SendOnboardingEmailButton({
  applicantEmail,
  applicantName,
  studentName,
  lastSentAt,
}: {
  applicantEmail: string;
  applicantName: string;
  studentName: string;
  lastSentAt?: string;
}) {
  const router = useRouter();
  const [, startRefreshTransition] = useTransition();
  const handledRef = useRef<RegistrationActionState>(INITIAL_STATE);

  const [state, formAction, pending] = useActionState(
    sendOnboardingEmailAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state === handledRef.current || state.status === "idle") return;
    handledRef.current = state;

    if (state.status === "success") {
      toast.success(state.message ?? "Onboarding email sent.");
      startRefreshTransition(() => {
        router.refresh();
      });
    } else if (state.status === "error") {
      toast.error(state.message ?? "Could not send onboarding email.");
    }
  }, [state, router]);

  const alreadySent = Boolean(lastSentAt || state.status === "success");

  return (
    <form action={formAction} className="inline-flex items-center gap-2">
      <input type="hidden" name="applicantEmail" value={applicantEmail} />
      <input type="hidden" name="applicantName" value={applicantName} />
      <input type="hidden" name="studentName" value={studentName} />

      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={pending}
        className="h-8 rounded-lg border-brand/30 bg-brand/10 px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-brand-foreground"
      >
        {alreadySent ? (
          <MailCheck className="mr-1.5 size-3.5" aria-hidden="true" />
        ) : (
          <Send className="mr-1.5 size-3.5" aria-hidden="true" />
        )}
        <span>
          {pending
            ? "Sending…"
            : alreadySent
              ? "Resend Onboarding Email"
              : "Send Onboarding Email"}
        </span>
      </Button>
    </form>
  );
}
