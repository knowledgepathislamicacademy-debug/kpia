"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";

import { signInAction, type AuthActionState } from "@/app/(auth)/actions";
import { AppButton } from "@/components/ui/app-button";

const INITIAL_LOGIN_STATE: AuthActionState = {
  status: "idle",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IDLE_STORAGE_KEY = "kpia:last-activity";

interface LoginFormProps {
  redirectTo?: string;
  passwordUpdated?: boolean;
}

export function LoginForm({
  redirectTo,
  passwordUpdated = false,
}: LoginFormProps) {
  const [state, formAction, isPending] = React.useActionState<
    AuthActionState,
    FormData
  >(signInAction, INITIAL_LOGIN_STATE);

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const isFormComplete =
    EMAIL_PATTERN.test(email.trim()) && password.length >= 8;

  const alertMessage = state.status === "error" ? state.message : undefined;

  const handleSubmit = () => {
    try {
      window.localStorage.removeItem(IDLE_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  };

  return (
    <div className="space-y-4">
      <form
        action={formAction}
        onSubmit={handleSubmit}
        className="space-y-4"
        noValidate
      >
        {redirectTo ? (
          <input type="hidden" name="redirectTo" value={redirectTo} />
        ) : null}

        {alertMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{alertMessage}</span>
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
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
              id="login-email"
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

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-foreground sm:text-sm"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              placeholder="At least 8 characters"
              className="h-11 w-full rounded-xl border border-input bg-background pr-11 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {state.fieldErrors?.password?.[0] ? (
            <p className="text-xs font-medium text-destructive">
              {state.fieldErrors.password[0]}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-brand hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {passwordUpdated ? (
          <p
            role="status"
            className="rounded-xl border border-brand/25 bg-secondary/60 p-3 text-xs text-foreground sm:text-sm"
          >
            Your password has been updated. Sign in with your new password.
          </p>
        ) : null}

        <AppButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isFormComplete}
          isLoading={isPending}
          loadingText="Signing in..."
          className="min-h-12 rounded-xl"
        >
          <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
            <span>Sign in</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-gold"
              aria-hidden="true"
            />
          </span>
        </AppButton>

        <p className="pt-1 text-center text-xs text-muted-foreground sm:text-sm">
          New to KPIA?{" "}
          <Link
            href="/register"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Create account
          </Link>
        </p>
      </form>
    </div>
  );
}
