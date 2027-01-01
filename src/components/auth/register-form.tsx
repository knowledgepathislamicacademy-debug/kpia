"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";

import {
  registerAccountAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import type { SelfSignupRole } from "@/validations/auth";
import { AppButton } from "@/components/ui/app-button";
import { cn } from "@/lib/utils";

const INITIAL_REGISTER_STATE: AuthActionState = {
  status: "idle",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d][\d\s().-]{6,23}$/;

function maskEmail(value: string): string {
  const [localPart, domain] = value.split("@");
  if (!localPart || !domain) return "your email address";
  return `${localPart.slice(0, 1)}•••@${domain}`;
}

interface RegisterFormProps {
  defaultRole?: SelfSignupRole;
  lockRole?: boolean;
}

const ROLE_META: Record<
  SelfSignupRole,
  { shortLabel: string; fullLabel: string }
> = {
  PARENT: { shortLabel: "Parent", fullLabel: "Parent / Guardian" },
  STUDENT: { shortLabel: "Student", fullLabel: "Student / Learner" },
  TUTOR: { shortLabel: "Tutor", fullLabel: "Tutor / Staff" },
};

export function RegisterForm({
  defaultRole = "PARENT",
  lockRole = false,
}: RegisterFormProps) {
  const [state, formAction, isPending] = React.useActionState<
    AuthActionState,
    FormData
  >(registerAccountAction, INITIAL_REGISTER_STATE);

  const [role, setRole] = React.useState<SelfSignupRole>(defaultRole);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const isPasswordValid = password.length >= 8 && password.length <= 128;
  const isPhoneValid = PHONE_PATTERN.test(phone.trim());
  const isFormComplete =
    fullName.trim().length >= 2 &&
    EMAIL_PATTERN.test(email.trim()) &&
    isPhoneValid &&
    isPasswordValid &&
    confirmPassword === password;

  if (state.status === "verification_sent") {
    return (
      <div
        role="status"
        className="space-y-3 rounded-2xl border border-brand/25 bg-secondary/50 p-5 text-center"
      >
        <CheckCircle2
          className="mx-auto h-7 w-7 text-brand"
          aria-hidden="true"
        />
        <h2 className="text-base font-bold text-foreground">
          Confirm your email
        </h2>
        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {state.message} Sent to{" "}
          <span className="font-semibold text-foreground">
            {maskEmail(email)}
          </span>
          .
        </p>
        <Link
          href="/verify-email"
          className="inline-block pt-1 text-xs font-semibold text-brand underline-offset-4 hover:underline sm:text-sm"
        >
          Didn’t receive it? Resend verification email
        </Link>
        <Link
          href="/login"
          className="inline-block pt-1 text-xs font-semibold text-brand underline-offset-4 hover:underline sm:text-sm"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-3.5" noValidate>
        <input type="hidden" name="role" value={role} />

        {state.status === "error" && state.message ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{state.message}</span>
          </div>
        ) : null}

        {!lockRole ? (
          <div className="grid w-full grid-cols-3 gap-2 rounded-xl border border-border bg-background p-1">
            {(["PARENT", "STUDENT", "TUTOR"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setRole(option)}
                aria-pressed={role === option}
                className={cn(
                  "h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors sm:text-sm",
                  role === option
                    ? "bg-brand text-brand-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {ROLE_META[option].shortLabel}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex w-full items-center justify-between rounded-xl border border-border bg-secondary/50 px-3.5 py-2.5 text-xs">
            <span className="font-medium text-muted-foreground">
              Registering as:{" "}
              <strong className="font-bold text-foreground">
                {ROLE_META[role].fullLabel}
              </strong>
            </span>
            <Link
              href="/register"
              className="font-semibold text-brand hover:underline"
            >
              Switch
            </Link>
          </div>
        )}

        {/* Full name (full row) */}
        <div className="w-full space-y-1.5">
          <label
            htmlFor="register-name"
            className="block text-xs font-semibold text-foreground sm:text-sm"
          >
            Full name
          </label>
          <div className="relative">
            <User
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-name"
              name="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoComplete="name"
              required
              placeholder="Your full name"
              className="h-11 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          {state.fieldErrors?.fullName?.[0] ? (
            <p className="text-xs font-medium text-destructive">
              {state.fieldErrors.fullName[0]}
            </p>
          ) : null}
        </div>

        {/* Email address (full row) */}
        <div className="w-full space-y-1.5">
          <label
            htmlFor="register-email"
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
              id="register-email"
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

        {/* Phone / WhatsApp (full row, required) */}
        <div className="w-full space-y-1.5">
          <label
            htmlFor="register-phone"
            className="block text-xs font-semibold text-foreground sm:text-sm"
          >
            Phone / WhatsApp
          </label>
          <div className="relative">
            <Phone
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              required
              placeholder="+234 800 000 0000"
              className="h-11 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          {state.fieldErrors?.phone?.[0] ? (
            <p className="text-xs font-medium text-destructive">
              {state.fieldErrors.phone[0]}
            </p>
          ) : null}
        </div>

        {/* Keep password fields on separate rows at every viewport width. */}
        <div className="grid w-full grid-cols-1 gap-3.5">
          <div className="w-full space-y-1.5">
            <label
              htmlFor="register-password"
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
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                placeholder="At least 8 characters"
                className="h-11 w-full rounded-xl border border-input bg-background pr-10 pl-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand focus:ring-2 focus:ring-brand/20"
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
          </div>

          <div className="w-full space-y-1.5">
            <label
              htmlFor="register-confirm"
              className="block text-xs font-semibold text-foreground sm:text-sm"
            >
              Confirm password
            </label>
            <input
              id="register-confirm"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
              placeholder="Repeat password"
              className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/75 focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            {state.fieldErrors?.confirmPassword?.[0] ? (
              <p className="text-xs font-medium text-destructive">
                {state.fieldErrors.confirmPassword[0]}
              </p>
            ) : null}
          </div>
        </div>

        <AppButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!isFormComplete}
          isLoading={isPending}
          loadingText="Creating account..."
          className="mt-1 rounded-xl text-base font-bold shadow-sm disabled:cursor-not-allowed disabled:bg-brand/55 disabled:text-brand-foreground disabled:opacity-100"
        >
          <span className="flex w-full min-w-0 items-center justify-center gap-2 text-center">
            <span>Create account</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-gold"
              aria-hidden="true"
            />
          </span>
        </AppButton>

        <p className="pt-1 text-center text-xs text-muted-foreground sm:text-sm">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
