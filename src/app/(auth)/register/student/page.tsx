import * as React from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { RedirectIfAuthenticated } from "@/lib/auth/session-guard";

export const metadata: Metadata = {
  title: "Student Registration",
  description: `Create a Student / Learner account at ${ACADEMY_CONFIG.brand.fullName} (${ACADEMY_CONFIG.brand.initials}).`,
};

export default function StudentRegisterPage() {
  return (
    <AuthShell
      headline="Begin your path in"
      highlight="sacred knowledge."
      description={`Create a Student / Learner account to join classes and submit assignments at ${ACADEMY_CONFIG.brand.shortName}.`}
      cardTitle="Student account"
      cardSubtitle="Register as a student or learner."
    >
      <React.Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </React.Suspense>
      <RegisterForm defaultRole="STUDENT" lockRole />
    </AuthShell>
  );
}