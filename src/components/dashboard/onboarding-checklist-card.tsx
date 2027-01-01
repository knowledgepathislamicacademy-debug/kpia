import Link from "next/link";
import { CheckCircle2, Circle, LockKeyhole } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  ctaLabel?: string;
  ctaHref?: string;
}

export function OnboardingChecklistCard({
  title = "Academy onboarding progress",
  subtitle,
  steps,
  resourcesUnlocked,
}: {
  title?: string;
  subtitle: string;
  steps: OnboardingStep[];
  resourcesUnlocked: boolean;
}) {
  const completedCount = steps.filter((s) => s.completed).length;

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
          {completedCount} of {steps.length} complete
        </span>
      </CardHeader>

      <CardContent className="space-y-4 p-5 sm:p-6">
        <ul className="space-y-3">
          {steps.map((step) => (
            <li
              key={step.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/70 bg-background/60 p-3.5"
            >
              <div className="flex items-start gap-3">
                {step.completed ? (
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>

              {!step.completed && step.ctaHref && step.ctaLabel ? (
                <Link
                  href={step.ctaHref}
                  className="text-xs font-semibold text-brand underline-offset-4 hover:underline"
                >
                  {step.ctaLabel}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>

        {!resourcesUnlocked ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs text-foreground">
            <LockKeyhole
              className="mt-0.5 size-4 shrink-0 text-gold"
              aria-hidden="true"
            />
            <p>
              Live class links, assignments, and attendance records unlock once your
              account is approved and placed into an active class group.
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}