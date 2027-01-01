"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { confirmEmailAction, type AuthActionState } from "@/app/(auth)/actions";
import { AppButton } from "@/components/ui/app-button";

const INITIAL: AuthActionState = { status: "idle" };

export function ConfirmEmailForm({ token }: { token: string }) {
  const [state, action, pending] = React.useActionState(confirmEmailAction, INITIAL);
  return (
    <form action={action} className="space-y-4 text-center">
      <input type="hidden" name="token" value={token} />
      {state.status === "success" ? (
        <div role="status" className="space-y-4">
          <CheckCircle2 className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">{state.message}</p>
          <Link href="/login" className="font-semibold text-brand hover:underline">Sign in</Link>
        </div>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-muted-foreground">Confirm your email address to finish creating your account.</p>
          {state.status === "error" ? <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-left text-sm text-destructive"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{state.message}</div> : null}
          <AppButton type="submit" fullWidth size="lg" isLoading={pending} loadingText="Verifying email...">Verify email</AppButton>
          {state.status === "error" ? <Link href="/verify-email" className="block text-sm font-semibold text-brand hover:underline">Request a fresh verification email</Link> : null}
        </>
      )}
    </form>
  );
}
