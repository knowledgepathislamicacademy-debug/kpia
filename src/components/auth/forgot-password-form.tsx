"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";

import {
  requestPasswordResetAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { AppButton } from "@/components/ui/app-button";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = React.useActionState(
    requestPasswordResetAction,
    INITIAL_STATE,
  );
  const [email, setEmail] = React.useState("");

  if (state.status === "message_sent") {
    return (
      <div role="status" className="space-y-4 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-muted-foreground">{state.message}</p>
        <Link className="text-sm font-semibold text-brand hover:underline" href="/login">
          Return to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Enter your account email. If an account exists, the recovery service will attempt to send a link; check spam if it does not arrive.
      </p>
      {state.status === "error" ? (
        <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="forgot-email" className="text-sm font-semibold">Email address</label>
        <div className="relative">
          <Mail className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(state.fieldErrors?.email?.length)}
            className="h-11 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>
        {state.fieldErrors?.email?.[0] ? <p className="text-xs text-destructive">{state.fieldErrors.email[0]}</p> : null}
      </div>
      <AppButton type="submit" fullWidth size="lg" isLoading={isPending} loadingText="Sending request...">
        Send recovery link
      </AppButton>
      <p className="text-center text-sm text-muted-foreground">
        Remembered your password? <Link className="font-semibold text-brand hover:underline" href="/login">Sign in</Link>
      </p>
    </form>
  );
}
