"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, Lock } from "lucide-react";

import {
  updatePasswordAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { AppButton } from "@/components/ui/app-button";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, isPending] = React.useActionState(
    updatePasswordAction,
    INITIAL_STATE,
  );
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <p className="text-sm leading-relaxed text-muted-foreground">Choose a new password for your account.</p>
      {state.status === "error" ? (
        <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      ) : null}
      <div className="space-y-1.5">
        <label htmlFor="reset-password" className="text-sm font-semibold">New password</label>
        <div className="relative">
          <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="reset-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            className="h-11 w-full rounded-xl border border-input bg-background px-10 pr-20 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-2 rounded-md px-2 text-xs font-semibold text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={showPassword ? "Hide passwords" : "Show passwords"}>
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        {state.fieldErrors?.password?.[0] ? <p className="text-xs text-destructive">{state.fieldErrors.password[0]}</p> : null}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="confirm-password" className="text-sm font-semibold">Confirm new password</label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={8}
          className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        {state.fieldErrors?.confirmPassword?.[0] ? <p className="text-xs text-destructive">{state.fieldErrors.confirmPassword[0]}</p> : null}
      </div>
      <AppButton type="submit" fullWidth size="lg" isLoading={isPending} loadingText="Updating password...">
        Update password
      </AppButton>
      <p className="text-center text-sm text-muted-foreground">
        Link expired? <Link className="font-semibold text-brand hover:underline" href="/forgot-password">Request another</Link>
      </p>
    </form>
  );
}
