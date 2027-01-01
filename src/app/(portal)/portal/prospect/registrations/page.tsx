import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  OnboardingChecklistCard,
  type OnboardingStep,
} from "@/components/dashboard/onboarding-checklist-card";
import { getProspectRegistrationsData } from "@/lib/dashboard/data";

export default function ProspectRegistrationsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <ProspectRegistrationsContent />
    </DashboardContentBoundary>
  );
}

async function ProspectRegistrationsContent() {
  const { session, registrations } = await getProspectRegistrationsData();

  const steps: OnboardingStep[] = [
    {
      id: "email",
      title: "Verify email address",
      description: "Your portal email is confirmed.",
      completed: true,
    },
    {
      id: "registration",
      title: "Submit a programme registration",
      description:
        "Choose a seasonal cohort or core subject track for admissions review.",
      completed: registrations.length > 0,
      ctaLabel: "Browse programmes",
      ctaHref: "/programmes",
    },
    {
      id: "approval",
      title: "Admissions review & role placement",
      description:
        "An administrator reviews your registration and assigns your student or parent portal access.",
      completed:
        session.profile.approvalStatus === "APPROVED" &&
        registrations.some((r) => r.status === "APPROVED"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Prospective learner</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My registrations
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your programme applications and onboarding status.
          </p>
        </div>
        <Link
          href="/programmes"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
        >
          <span>Apply for a programme</span>
          <ArrowRight className="size-4 text-gold" aria-hidden="true" />
        </Link>
      </div>

      <OnboardingChecklistCard
        subtitle="Complete these steps to move from prospect to active class placement."
        steps={steps}
        resourcesUnlocked={false}
      />

      {registrations.length ? (
        <ul className="space-y-3">
          {registrations.map((reg) => (
            <li
              key={reg.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div>
                <p className="text-sm font-bold text-foreground">
                  {reg.programme.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Learner: {reg.studentName} · {reg.programme.category}
                </p>
                {reg.reviewNote ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Admissions note: {reg.reviewNote}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-brand/10 px-2.5 py-1 font-semibold text-brand">
                  {reg.status.replaceAll("_", " ")}
                </span>
                <span className="rounded-full bg-accent px-2.5 py-1 font-semibold text-accent-foreground">
                  {reg.paymentState.replaceAll("_", " ")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No registrations submitted yet"
          description="Browse our programmes and submit an application to start placement."
        />
      )}
    </div>
  );
}