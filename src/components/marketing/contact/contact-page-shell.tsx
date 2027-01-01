"use client";

import type { ReactNode } from "react";

import { SectionLabel } from "@/components/marketing/section-label";
import { Reveal } from "@/components/motion/reveal";
import { useLocale } from "@/i18n/locale-context";

export function ContactPageHeader() {
  const { dictionary } = useLocale();
  const t = dictionary.contactPage;

  return (
    <Reveal>
      <div className="mx-auto max-w-3xl text-center">
        <SectionLabel>{t.label}</SectionLabel>

        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {t.headingPrefix}{" "}
          <span className="text-brand">{t.headingHighlight}</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          {t.description}
        </p>
      </div>
    </Reveal>
  );
}

export function RegistrationCardShell({ children }: { children: ReactNode }) {
  const { dictionary } = useLocale();
  const t = dictionary.contactPage.formCard;

  return (
    <section
      aria-labelledby="registration-heading"
      className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="mb-7">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
          {t.label}
        </span>

        <h2
          id="registration-heading"
          className="mt-2 text-2xl font-bold tracking-tight text-foreground"
        >
          {t.heading}
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t.description}
        </p>
      </div>

      {children}
    </section>
  );
}
