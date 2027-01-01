import * as React from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { RedirectIfAuthenticated } from "@/lib/auth/session-guard";

export const metadata: Metadata = {
  title: "Tutor Registration",
  description: `Create a Tutor / Staff account at ${ACADEMY_CONFIG.brand.fullName} (${ACADEMY_CONFIG.brand.initials}).`,
};

export default function TutorRegisterPage() {
  return (
    <AuthShell
      headline="Teach and mentor"
      highlight="structured cohorts."
      description={`Register as a tutor or academy staff member at ${ACADEMY_CONFIG.brand.shortName}. Verify your email to access your portal while admissions completes account approval.`}
      cardTitle="Tutor account"
      cardSubtitle="Register as a tutor or staff member."
    >
      <React.Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </React.Suspense>
      <RegisterForm defaultRole="TUTOR" lockRole />
    </AuthShell>
  );
}
