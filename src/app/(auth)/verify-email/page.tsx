import type { Metadata } from "next";
import { Suspense } from "react";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyEmailCard } from "@/components/auth/verify-email-card";
import { ConfirmEmailForm } from "@/components/auth/confirm-email-form";

export const metadata: Metadata = {
  title: "Verify Email",
  description: `Verify your email address to activate your ${ACADEMY_CONFIG.brand.shortName} portal account.`,
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

interface VerifyEmailPageProps { searchParams: Promise<{ error?: string; token?: string }> }

export default function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  return (
    <Suspense fallback={
      <AuthShell
        headline="Confirm your email"
        highlight="to continue."
        description={`Every new ${ACADEMY_CONFIG.brand.shortName} account verifies via email before opening the portal.`}
        cardTitle="Verify your email"
        cardSubtitle="Loading verification options…"
      >
        <p role="status" className="text-center text-sm text-muted-foreground">Loading…</p>
      </AuthShell>
    }>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmailContent({ searchParams }: VerifyEmailPageProps) {
  const params = await searchParams;
  return (
    <AuthShell
      headline="Confirm your email"
      highlight="to continue."
      description={`Every new ${ACADEMY_CONFIG.brand.shortName} account verifies via email before opening the portal.`}
      cardTitle="Verify your email"
      cardSubtitle="Open the magic link sent to your inbox or request another one."
    >
      {params.token ? <ConfirmEmailForm token={params.token} /> : <VerifyEmailCard hasExpiredLink={params.error === "expired"} />}
    </AuthShell>
  );
}
