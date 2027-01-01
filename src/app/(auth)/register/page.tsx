import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, Users, BookOpen } from "lucide-react";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { RedirectIfAuthenticated } from "@/lib/auth/session-guard";

export const metadata: Metadata = {
  title: "Create Account",
  description: `Choose a Parent, Student, or Tutor account at ${ACADEMY_CONFIG.brand.fullName} (${ACADEMY_CONFIG.brand.initials}).`,
};

export default function RegisterGatewayPage() {
  return (
    <AuthShell
      headline="Structured learning"
      highlight="for every family."
      description={`Select your account type to get started with ${ACADEMY_CONFIG.brand.shortName}.`}
      cardTitle="Choose account type"
      cardSubtitle="Select the route that fits how you use KPIA."
    >
      <React.Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </React.Suspense>

      <div className="space-y-3">
        <Link
          href="/register/parent"
          className="flex items-center justify-between rounded-xl border border-border bg-background p-4 transition-colors hover:border-brand hover:bg-secondary/50"
        >
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 text-brand" aria-hidden="true" />
            <div>
              <div className="text-sm font-bold text-foreground">
                Parent / Guardian
              </div>
              <div className="text-xs text-muted-foreground">
                Manage children &amp; track progress
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-brand">Continue →</span>
        </Link>

        <Link
          href="/register/student"
          className="flex items-center justify-between rounded-xl border border-border bg-background p-4 transition-colors hover:border-brand hover:bg-secondary/50"
        >
          <div className="flex items-center gap-3">
            <GraduationCap className="h-5 w-5 text-brand" aria-hidden="true" />
            <div>
              <div className="text-sm font-bold text-foreground">
                Student / Learner
              </div>
              <div className="text-xs text-muted-foreground">
                Join live classes &amp; submit tasks
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-brand">Continue →</span>
        </Link>

        <Link
          href="/register/tutor"
          className="flex items-center justify-between rounded-xl border border-border bg-background p-4 transition-colors hover:border-brand hover:bg-secondary/50"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-brand" aria-hidden="true" />
            <div>
              <div className="text-sm font-bold text-foreground">
                Tutor / Staff
              </div>
              <div className="text-xs text-muted-foreground">
                Teach cohorts &amp; guide learners
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-brand">Continue →</span>
        </Link>

        <p className="pt-3 text-center text-xs text-muted-foreground sm:text-sm">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
