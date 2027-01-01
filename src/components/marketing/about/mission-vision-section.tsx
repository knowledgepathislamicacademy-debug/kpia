"use client";

import { BookOpen, Compass } from "lucide-react";

import { useLocale } from "@/i18n/locale-context";

export function MissionVisionSection() {
  const { dictionary } = useLocale();
  const t = dictionary.aboutPage.missionVision;

  const statements = [
    {
      icon: BookOpen,
      ...t.mission,
    },
    {
      icon: Compass,
      ...t.vision,
    },
  ];

  return (
    <section className="bg-[#F8F7F1] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section Heading */}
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

        {/* Mission and Vision Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-16">
          {statements.map((statement) => {
            const Icon = statement.icon;

            return (
              <article
                key={statement.label}
                className="rounded-2xl border border-[#0D6049]/10 bg-white p-7 shadow-sm sm:p-9 lg:p-10"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D6049]/[0.07]">
                  <Icon
                    className="h-6 w-6 text-[#0D6049]"
                    aria-hidden="true"
                  />
                </div>

                <span className="mt-7 block text-xs font-bold uppercase tracking-[0.16em] text-[#B0891B]">
                  {statement.label}
                </span>

                <h3 className="mt-3 text-2xl font-bold leading-snug text-[#202B26]">
                  {statement.title}
                </h3>

                <p className="mt-4 text-base leading-8 text-[#626D67]">
                  {statement.description}
                </p>

                <div className="mt-8 h-1 w-16 rounded-full bg-[#B0891B]" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
