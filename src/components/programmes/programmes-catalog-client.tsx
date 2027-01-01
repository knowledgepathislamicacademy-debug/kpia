"use client";

import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  CheckCircle2,
} from "lucide-react";

import { parseLearningOutcomes } from "@/lib/programmes/outcomes";
import { SectionLabel } from "@/components/marketing/section-label";
import { Reveal } from "@/components/motion/reveal";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";

export interface PublicProgrammeItem {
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
  maxItems,
  clampItem = false,
}: {
  outcomes: string | null | undefined;
  maxItems?: number;
  clampItem?: boolean;
}) {
  const items = parseLearningOutcomes(outcomes, maxItems);
  if (items.length === 0) return null;

  return (
    <ul className="mt-4 space-y-2 text-xs font-medium leading-5 text-foreground/90 sm:text-sm">
      {items.map((item, idx) => (
        <li key={`${idx}-${item}`} className="flex items-start gap-2">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-brand"
            aria-hidden="true"
          />
          <span className={clampItem ? "line-clamp-2" : undefined}>
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ProgrammeCard({
  programme,
  seasonal = false,
}: {
  programme: PublicProgrammeItem;
  seasonal?: boolean;
}) {
  const { dictionary } = useLocale();
  const t = dictionary.programmesPage;

  const registrationHref = seasonal
    ? `/contact?programme=${encodeURIComponent(programme.id)}`
    : `/contact?programme=${encodeURIComponent(programme.slug)}`;

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md sm:p-6">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              seasonal
                ? "bg-accent text-accent-foreground"
                : "bg-brand/10 text-brand"
            }`}
          >
            {programme.category}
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
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {programme.summary}
          </p>
        ) : null}

        <OutcomesList outcomes={programme.outcomes} />
      </div>

      <div className="mt-6 space-y-3 border-t border-border/70 pt-4">
        <AppLinkButton
          href={registrationHref}
          variant={seasonal ? "primary" : "outline"}
          fullWidth
          className={`rounded-xl ${
            seasonal
              ? ""
              : "border-brand/25 font-semibold hover:border-brand hover:bg-brand hover:text-brand-foreground"
          }`}
        >
          <span>{seasonal ? t.registerCohort : t.enrollEnquire}</span>
          <ArrowRight
            className="h-4 w-4 rtl:rotate-180"
            aria-hidden="true"
          />
        </AppLinkButton>
      </div>
    </article>
  );
}

export function ProgrammesPageHeader({
  platforms,
}: {
  platforms: readonly string[];
}) {
  const { dictionary } = useLocale();
  const t = dictionary.programmesPage;

  const formattedPlatforms =
    platforms.length > 1
      ? `${platforms.slice(0, -1).join(", ")} & ${platforms[platforms.length - 1]}`
      : (platforms[0] ?? "");

  return (
    <Reveal>
      <div className="mx-auto max-w-3xl text-center">
        <SectionLabel>{t.label}</SectionLabel>

        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {t.headingPrefix}{" "}
          <span className="text-brand">{t.headingHighlight}</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          {t.descriptionPrefix} {formattedPlatforms} {t.descriptionSuffix}
        </p>
      </div>
    </Reveal>
  );
}

export function ProgrammesCatalogClient({
  seasonal,
  core,
}: {
  seasonal: PublicProgrammeItem[];
  core: PublicProgrammeItem[];
}) {
  const { dictionary } = useLocale();
  const t = dictionary.programmesPage;

  if (seasonal.length === 0 && core.length === 0) {
    return (
      <div className="mt-14 rounded-2xl border border-border bg-card px-6 py-12 text-center">
        <BookOpen className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-bold text-foreground">
          {t.emptyTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {t.emptyDescription}
        </p>
        <div className="mt-6">
          <AppLinkButton href="/contact" variant="primary">
            <span>{t.emptyCta}</span>
            <ArrowRight
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </AppLinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-14 space-y-14 sm:mt-16 sm:space-y-16">
      {seasonal.length > 0 ? (
        <section aria-labelledby="seasonal-heading">
          <div className="mb-6 flex items-center gap-2.5">
            <CalendarRange className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2
              id="seasonal-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              {t.seasonalHeading}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {seasonal.map((programme, index) => (
              <Reveal key={programme.id} delay={index * 0.05}>
                <ProgrammeCard programme={programme} seasonal />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {core.length > 0 ? (
        <section aria-labelledby="core-subjects-heading">
          <div className="mb-6 flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-brand" aria-hidden="true" />
            <h2
              id="core-subjects-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              {t.coreHeading}
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {core.map((programme, index) => (
              <Reveal key={programme.id} delay={index * 0.04}>
                <ProgrammeCard programme={programme} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
