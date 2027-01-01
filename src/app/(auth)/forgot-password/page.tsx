import * as React from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { RedirectIfAuthenticated } from "@/lib/auth/session-guard";

export const metadata: Metadata = {
  title: "Recover Password",
  description: `Request password recovery for ${ACADEMY_CONFIG.brand.fullName}.`,
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      headline="Return to your"
      highlight="learning journey."
      description="We’ll help you securely regain access to your academy account."
      cardTitle="Forgot your password?"
      cardSubtitle="We’ll send a recovery link if an account exists."
    >
      <React.Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </React.Suspense>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
