"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useLocale } from "@/i18n/locale-context";

export function AboutCtaSection() {
  const { dictionary } = useLocale();
  const t = dictionary.aboutPage.cta;

  return (
    <section className="border-t bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#0D6049] px-6 py-12 text-center sm:px-12 sm:py-16 lg:px-16">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#D5B65D]">
          {t.label}
        </span>

        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
          {t.heading}
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-white/75">
          {t.description}
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <Link
            href="/programmes"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0D6049] transition-colors hover:bg-[#F1F0E9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D6049]"
          >
            <span>{t.primaryCta}</span>
            <ArrowRight
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D6049]"
          >
            {t.secondaryCta}
          </Link>
        </div>
      </div>
    </section>
  );
}
