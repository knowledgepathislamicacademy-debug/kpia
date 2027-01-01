import { Suspense } from "react";

import { getPublicProgrammes } from "@/lib/programmes/catalog";
import {
  ProgrammesSectionGrid,
  ProgrammesSectionHeader,
  type PublicProgrammeCardData,
} from "./programmes-section-client";

type PublicProgramme = Awaited<ReturnType<typeof getPublicProgrammes>>[number];

function ProgrammeCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-[290px] animate-pulse flex-col justify-between rounded-2xl border border-border/80 bg-card p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="h-6 w-24 rounded-full bg-muted" />
          <div className="h-4 w-24 rounded bg-muted" />
        </div>
        <div className="mt-5 h-5 w-2/3 rounded bg-muted" />
        <div className="mt-3 h-3.5 w-full rounded bg-muted" />
        <div className="mt-2 h-3.5 w-4/5 rounded bg-muted" />
      </div>
      <div className="space-y-3 border-t border-border/70 pt-4">
        <div className="h-3.5 w-1/2 rounded bg-muted" />
        <div className="h-10 w-full rounded-xl bg-muted" />
      </div>
    </div>
  );
}

function ProgrammesSectionSkeleton() {
  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <ProgrammeCardSkeleton key={index} />
      ))}
    </div>
  );
}

async function ProgrammesSectionContent() {
  let programmes: PublicProgramme[] = [];

  try {
    programmes = await getPublicProgrammes();
  } catch {
    programmes = [];
  }

  const seasonal = programmes.filter((p) => p.isSeasonal);
  const core = programmes.filter((p) => !p.isSeasonal);
  const featured: PublicProgrammeCardData[] = [...seasonal, ...core]
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      arabicTitle: p.arabicTitle,
      category: p.category,
      summary: p.summary,
      outcomes: p.outcomes,
      isSeasonal: p.isSeasonal,
    }));

  return <ProgrammesSectionGrid programmes={featured} />;
}

export function ProgrammesSection() {
  return (
    <section
      id="programmes"
      aria-labelledby="programmes-heading"
      className="border-b border-border/80 bg-secondary/40 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ProgrammesSectionHeader />

        <Suspense fallback={<ProgrammesSectionSkeleton />}>
          <ProgrammesSectionContent />
        </Suspense>
      </div>
    </section>
  );
}
