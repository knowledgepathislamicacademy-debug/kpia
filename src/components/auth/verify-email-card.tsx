"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Mail } from "lucide-react";

import {
  resendVerificationAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { AppButton } from "@/components/ui/app-button";

const INITIAL_VERIFY_STATE: AuthActionState = { status: "idle" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface VerifyEmailCardProps {
  initialEmail?: string;
  hasExpiredLink?: boolean;
}

export function VerifyEmailCard({
  initialEmail = "",
  hasExpiredLink = false,
}: VerifyEmailCardProps) {
  const [state, formAction, isPending] = React.useActionState<
    AuthActionState,
    FormData
  >(resendVerificationAction, INITIAL_VERIFY_STATE);

  const [email, setEmail] = React.useState(initialEmail);
  const [cooldown, setCooldown] = React.useState(0);
  const isComplete = EMAIL_PATTERN.test(email.trim());

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  return (
    <div className="space-y-4">
      {hasExpiredLink && state.status === "idle" ? (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs leading-relaxed text-destructive sm:text-sm">
          This verification link is invalid, expired, or already used. Enter your email below to request a fresh link.
        </div>
      ) : null}
      {state.status === "verification_sent" ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-brand/25 bg-secondary/60 p-3.5 text-xs leading-relaxed text-foreground sm:text-sm"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-brand"
            aria-hidden="true"
          />
          <span>{state.message}</span>
        </div>
      ) : null}

      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      ) : null}

      <form
        action={formAction}
        onSubmit={() => setCooldown(60)}
        className="space-y-3.5"
        noValidate
      >
        <div className="space-y-1.5">
          <label
            htmlFor="verify-email-input"
            className="block text-xs font-semibold text-foreground sm:text-sm"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="verify-email-input"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              placeholder="name@example.com"
              className="h-11 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          {state.fieldErrors?.email?.[0] ? (
            <p className="text-xs font-medium text-destructive">
              {state.fieldErrors.email[0]}
            </p>
          ) : null}
        </div>

        <AppButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isComplete || cooldown > 0}
          isLoading={isPending}
          loadingText="Sending verification email..."
          className="rounded-xl"
        >
          <span>{cooldown > 0 ? `Try again in ${cooldown}s` : "Resend verification email"}</span>
          <ArrowRight className="h-4 w-4 text-gold" aria-hidden="true" />
        </AppButton>

        <p className="pt-1 text-center text-xs text-muted-foreground sm:text-sm">
          Already verified?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Sign in to portal
          </Link>
        </p>
      </form>
    </div>
  );
}
