import * as React from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { RedirectIfAuthenticated } from "@/lib/auth/session-guard";

export const metadata: Metadata = {
  title: "Parent Registration",
  description: `Create a Parent / Guardian account at ${ACADEMY_CONFIG.brand.fullName} (${ACADEMY_CONFIG.brand.initials}).`,
};

export default function ParentRegisterPage() {
  return (
    <AuthShell
      headline="Guide your children's"
      highlight="learning journey."
      description={`Create a Parent / Guardian account to enroll learners and follow progress at ${ACADEMY_CONFIG.brand.shortName}.`}
      cardTitle="Parent account"
      cardSubtitle="Register as a parent or guardian."
    >
      <React.Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </React.Suspense>
      <RegisterForm defaultRole="PARENT" lockRole />
    </AuthShell>
  );
}