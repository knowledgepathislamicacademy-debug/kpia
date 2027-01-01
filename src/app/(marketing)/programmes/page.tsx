import { Suspense } from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG } from "@/config/academy";
import { getPublicProgrammes } from "@/lib/programmes/catalog";
import {
  ProgrammesCatalogClient,
  ProgrammesPageHeader,
  type PublicProgrammeItem,
} from "@/components/programmes/programmes-catalog-client";
// import {
// ProgrammesCatalogClient,
// ProgrammesPageHeader,
// type PublicProgrammeItem,
// } from "@/components/marketing/programmes/programmes-catalog-client";

export const metadata: Metadata = {
  title: "Programmes & Subjects",
  description:
    "Explore seasonal cohorts and structured learning programmes across Quran, Tajweed, Hifz, and Arabic Language.",
  alternates: {
    canonical: "/programmes",
  },
};

function ProgrammeCardSkeleton() {
  return (
    <div className="h-[290px] animate-pulse rounded-2xl border border-border bg-card p-6">
      <div className="flex justify-between">
        <div className="h-6 w-20 rounded-full bg-muted" />
        <div className="h-4 w-24 rounded bg-muted" />
      </div>

      <div className="mt-6 h-5 w-2/3 rounded bg-muted" />
      <div className="mt-4 h-3 w-full rounded bg-muted" />
      <div className="mt-2 h-3 w-4/5 rounded bg-muted" />

      <div className="mt-8 h-px bg-border" />
      <div className="mt-5 h-10 w-full rounded-xl bg-muted" />
    </div>
  );
}

function ProgrammesCatalogSkeleton() {
  return (
    <div className="mt-14 space-y-14">
      <section>
        <div className="mb-6 h-7 w-56 animate-pulse rounded bg-muted" />
        <div className="grid gap-6 md:grid-cols-2">
          <ProgrammeCardSkeleton />
        </div>
      </section>

      <section>
        <div className="mb-6 h-7 w-52 animate-pulse rounded bg-muted" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <ProgrammeCardSkeleton key={index} />
          ))}
        </div>
      </section>
    </div>
  );
}

async function ProgrammesCatalogContent() {
  const programmes = await getPublicProgrammes();

  const serialize = (p: (typeof programmes)[number]): PublicProgrammeItem => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    arabicTitle: p.arabicTitle,
    category: p.category,
    summary: p.summary,
    outcomes: p.outcomes,
    isSeasonal: p.isSeasonal,
  });

  const seasonal = programmes.filter((p) => p.isSeasonal).map(serialize);
  const core = programmes.filter((p) => !p.isSeasonal).map(serialize);

  return <ProgrammesCatalogClient seasonal={seasonal} core={core} />;
}

export default function ProgrammesPage() {
  return (
    <main className="bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <ProgrammesPageHeader platforms={ACADEMY_CONFIG.contact.platforms} />

        <Suspense fallback={<ProgrammesCatalogSkeleton />}>
          <ProgrammesCatalogContent />
        </Suspense>
      </div>
    </main>
  );
}
