"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  GraduationCap,
  Languages,
} from "lucide-react";

import { useLocale } from "@/i18n/locale-context";

export function AboutProgrammesSection() {
  const { dictionary } = useLocale();
  const t = dictionary.aboutPage.programmes;

  const learningAreas = [
    { icon: BookOpen, ...t.areas.reading },
    { icon: BookMarked, ...t.areas.tajweed },
    { icon: GraduationCap, ...t.areas.hifz },
    { icon: Languages, ...t.areas.arabic },
  ];

  return (
    <section className="bg-[#F8F7F1] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#B0891B]">
            {t.label}
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#202B26] sm:text-4xl">
            {t.heading}
          </h2>

          <p className="mt-5 text-base leading-8 text-[#626D67]">
            {t.description}
          </p>
        </div>

        {/* Learning Area Cards */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {learningAreas.map((area) => {
            const Icon = area.icon;

            return (
              <article
                key={area.number}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E6EAE5] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#0D6049]/20 hover:shadow-lg sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D6049]/[0.07] transition-colors group-hover:bg-[#0D6049]">
                    <Icon
                      className="h-6 w-6 text-[#0D6049] transition-colors group-hover:text-white"
                      aria-hidden="true"
                    />
                  </div>

                  <span className="text-sm font-bold tracking-wider text-[#B0891B]/80">
                    {area.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-[#202B26]">
                  {area.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#626D67]">
                  {area.description}
                </p>

                <div className="mt-7 h-1 w-10 rounded-full bg-[#B0891B] transition-all duration-300 group-hover:w-16" />
              </article>
            );
          })}
        </div>

        {/* Programmes CTA */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/programmes"
            className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#0D6049] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#094B39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6049] focus-visible:ring-offset-2"
          >
            <span>{t.cta}</span>
            <ArrowRight
              className="h-4 w-4 rtl:rotate-180"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
