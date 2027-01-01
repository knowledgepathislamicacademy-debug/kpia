"use client";

import { ArrowRight, BookOpen, CalendarRange, CheckCircle2 } from "lucide-react";

import { parseLearningOutcomes } from "@/lib/programmes/outcomes";
import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/marketing/section-label";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";

export interface PublicProgrammeCardData {
  id: string;
  slug: string;
  title: string;
  arabicTitle: string | null;
  category: string;
  summary: string | null;
  outcomes: string | null;
  isSeasonal: boolean;
}

function OutcomesList({
  outcomes,
  maxItems = 3,
}: {
  outcomes: string | null | undefined;
  maxItems?: number;
}) {
  const items = parseLearningOutcomes(outcomes, maxItems);
  if (items.length === 0) return null;

  return (
    <ul className="mt-3 space-y-1.5 text-xs font-medium leading-5 text-foreground/90">
      {items.map((item, idx) => (
        <li key={`${idx}-${item}`} className="flex items-start gap-2">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-brand"
            aria-hidden="true"
          />
          <span className="line-clamp-2">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function HomeProgrammeCard({
  programme,
}: {
  programme: PublicProgrammeCardData;
}) {
  const { dictionary } = useLocale();
  const t = dictionary.programmesSection;
  const isSeasonal = programme.isSeasonal;
  const registrationHref = isSeasonal
    ? `/contact?programme=${encodeURIComponent(programme.id)}`
    : `/contact?programme=${encodeURIComponent(programme.slug)}`;

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isSeasonal
                ? "bg-accent text-accent-foreground"
                : "bg-brand/10 text-brand"
            }`}
          >
            {isSeasonal ? (
              <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{programme.category}</span>
          </span>

          {programme.arabicTitle ? (
            <p
              dir="rtl"
              className="mt-1 font-arabic text-sm font-medium text-brand"
            >
              {programme.arabicTitle}
            </p>
          ) : null}
        </div>

        <h3 className="mt-4 text-lg font-bold text-foreground">
          {programme.title}
        </h3>

        {programme.summary ? (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {programme.summary}
          </p>
        ) : null}

        <OutcomesList outcomes={programme.outcomes} maxItems={3} />
      </div>

      <div className="mt-6 space-y-3 border-t border-border/70 pt-4">
        <AppLinkButton
          href={registrationHref}
          variant={isSeasonal ? "primary" : "outline"}
          fullWidth
          className={`rounded-xl ${
            isSeasonal
              ? ""
              : "border-brand/25 font-semibold hover:border-brand hover:bg-brand hover:text-brand-foreground"
          }`}
        >
          <span>{isSeasonal ? t.registerCohort : t.enquireProgramme}</span>
          <ArrowRight
            className="h-4 w-4 rtl:rotate-180"
            aria-hidden="true"
          />
        </AppLinkButton>
      </div>
    </article>
  );
}

export function ProgrammesSectionHeader() {
  const { dictionary } = useLocale();
  const t = dictionary.programmesSection;

  return (
    <Reveal>
      <div className="mx-auto max-w-2xl text-center">
        <SectionLabel>{t.label}</SectionLabel>

        <h2
          id="programmes-heading"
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
  );
}

export function ProgrammesSectionGrid({
  programmes,
}: {
  programmes: PublicProgrammeCardData[];
}) {
  const { dictionary } = useLocale();
  const t = dictionary.programmesSection;

  if (programmes.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-border bg-card px-6 py-12 text-center">
        <BookOpen className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
        <h3 className="mt-4 text-lg font-bold text-foreground">
          {t.emptyTitle}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {t.emptyDescription}
        </p>
        <div className="mt-6">
          <AppLinkButton
            href="/contact"
            variant="primary"
            className="rounded-full"
          >
            <span>{t.emptyCta}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </AppLinkButton>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {programmes.map((programme, index) => (
          <Reveal key={programme.id} delay={index * 0.05}>
            <HomeProgrammeCard programme={programme} />
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.12}>
        <div className="mt-10 text-center">
          <AppLinkButton
            href="/programmes"
            variant="primary"
            size="lg"
            className="rounded-full"
          >
            <span>{t.viewAll}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </AppLinkButton>
        </div>
      </Reveal>
    </>
  );
}
