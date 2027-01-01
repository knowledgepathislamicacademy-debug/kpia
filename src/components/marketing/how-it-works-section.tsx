"use client";

import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/marketing/section-label";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";

export function HowItWorksSection() {
  const { dictionary } = useLocale();
  const t = dictionary.howItWorks;

  const steps = [
    { id: "register", icon: BookOpen, ...t.steps.register },
    { id: "placement", icon: ClipboardCheck, ...t.steps.placement },
    { id: "classes", icon: GraduationCap, ...t.steps.classes },
  ];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-b border-border/80 bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel>{t.label}</SectionLabel>

            <h2
              id="how-it-works-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
            >
              {t.headingPrefix}{" "}
              <span className="text-brand">{t.headingHighlight}</span>
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t.description}
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3 lg:gap-7">
          {steps.map((item, index) => {
            const Icon = item.icon;

            return (
              <Reveal key={item.id} delay={index * 0.06}>
                <article className="h-full rounded-2xl border border-border/80 bg-card p-6 transition-all duration-200 hover:border-gold/50 hover:shadow-sm sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/30 bg-brand/10 text-brand">
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </span>

                    <span className="text-sm font-bold tracking-wider text-muted-foreground/60">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-foreground">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.12}>
          <div className="mt-10 text-center">
            <AppLinkButton
              href="/contact?type=trial"
              variant="primary"
              size="lg"
              className="rounded-full"
            >
              <span>{t.cta}</span>
              <ArrowRight
                className="h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </AppLinkButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
