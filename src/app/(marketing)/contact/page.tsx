import { Suspense } from "react";
import type { Metadata } from "next";

import { ACADEMY_CONFIG, getWhatsAppUrl } from "@/config/academy";
import { getPublicProgrammes } from "@/lib/programmes/catalog";
import { Reveal } from "@/components/motion/reveal";
import { ContactInfoCard } from "@/components/marketing/contact/contact-info-card";
import {
  ContactPageHeader,
  RegistrationCardShell,
} from "@/components/marketing/contact/contact-page-shell";
import {
  ProgrammeRegistrationForm,
  type ProgrammeOption,
} from "@/components/marketing/programme-registration-form";

export const metadata: Metadata = {
  title: "Programme Registration & Contact",
  description:
    "Register for a programme or contact Knowledge Path Islamic Academy admissions for placement and enquiries.",
  alternates: {
    canonical: "/contact",
  },
};

async function ContactRegistrationSection({
  searchParams,
}: {
  searchParams: Promise<{ programme?: string }>;
}) {
  const params = await searchParams;
  const programmes = await getPublicProgrammes();

  const options: ProgrammeOption[] = programmes.map((programme) => ({
    id: programme.id,
    slug: programme.slug,
    title: programme.title,
    category: programme.category,
    isSeasonal: programme.isSeasonal,
  }));

  const matched = params.programme
    ? options.find(
        (item) => item.id === params.programme || item.slug === params.programme,
      )
    : undefined;

  return (
    <ProgrammeRegistrationForm
      programmes={options}
      selectedProgrammeId={matched?.id}
    />
  );
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ programme?: string }>;
}) {
  const contactConfig = {
    email: ACADEMY_CONFIG.contact.email,
    phoneDisplay: ACADEMY_CONFIG.contact.phoneDisplay,
    whatsappNumber: ACADEMY_CONFIG.contact.whatsappNumber,
    whatsappUrl: getWhatsAppUrl(),
    locationSummary: ACADEMY_CONFIG.contact.locationSummary,
    scheduleSummary: ACADEMY_CONFIG.contact.scheduleSummary,
  };

  return (
    <main className="bg-background py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ContactPageHeader />

        <div className="mt-12 grid items-start gap-6 lg:mt-16 lg:grid-cols-[0.85fr_1.35fr] lg:gap-8">
          <Reveal>
            <ContactInfoCard config={contactConfig} />
          </Reveal>

          <Reveal delay={0.08}>
            <RegistrationCardShell>
              <Suspense
                fallback={
                  <div className="space-y-5" aria-busy="true">
                    <div className="h-12 animate-pulse rounded-xl bg-muted/60" />
                    <div className="h-12 animate-pulse rounded-xl bg-muted/60" />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="h-12 animate-pulse rounded-xl bg-muted/60" />
                      <div className="h-12 animate-pulse rounded-xl bg-muted/60" />
                    </div>
                    <div className="h-28 animate-pulse rounded-xl bg-muted/60" />
                    <div className="h-12 animate-pulse rounded-xl bg-muted/60" />
                  </div>
                }
              >
                <ContactRegistrationSection searchParams={searchParams} />
              </Suspense>
            </RegistrationCardShell>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
