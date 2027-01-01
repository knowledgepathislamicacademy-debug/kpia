import * as React from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { RedirectIfAuthenticated } from "@/lib/auth/session-guard";

export const metadata: Metadata = {
  title: "Sign In",
  description: `Sign in to ${ACADEMY_CONFIG.brand.fullName} (${ACADEMY_CONFIG.brand.initials}).`,
};

interface LoginPageProps {
  searchParams: Promise<{
    redirectTo?: string;
    password?: string;
  }>;
}

async function LoginContent({
  searchParams,
}: {
  searchParams: LoginPageProps["searchParams"];
}) {
  const params = await searchParams;

  return (
    <>
      <RedirectIfAuthenticated redirectTo={params.redirectTo} />
      <LoginForm
        redirectTo={params.redirectTo}
        passwordUpdated={params.password === "updated"}
      />
    </>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      headline="Structured learning"
      highlight="made clear."
      description={`Live Quran, Arabic, and Islamic studies with guided progress tracking at ${ACADEMY_CONFIG.brand.shortName}.`}
      cardTitle="Welcome back"
      cardSubtitle="Sign in to continue to your portal."
    >
      <React.Suspense
        fallback={
          <div className="space-y-4 py-2" aria-busy="true">
            <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
          </div>
        }
      >
        <LoginContent searchParams={searchParams} />
      </React.Suspense>
    </AuthShell>
  );
}
