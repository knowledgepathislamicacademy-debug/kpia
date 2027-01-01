"use client";

import {
  BookOpenCheck,
  GraduationCap,
  Repeat2,
  Users,
} from "lucide-react";

import { useLocale } from "@/i18n/locale-context";

export function LearningApproachSection() {
  const { dictionary } = useLocale();
  const t = dictionary.aboutPage.approach;

  const learningPrinciples = [
    { icon: BookOpenCheck, ...t.principles.structured },
    { icon: GraduationCap, ...t.principles.guided },
    { icon: Repeat2, ...t.principles.consistent },
    { icon: Users, ...t.principles.family },
  ];

  return (
    <section className="overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* Section Introduction */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#B0891B]">
              {t.label}
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#202B26] sm:text-4xl">
              {t.heading}
            </h2>

            <p className="mt-6 text-base leading-8 text-[#626D67]">
              {t.paragraph1}
            </p>

            <p className="mt-4 text-base leading-8 text-[#626D67]">
              {t.paragraph2}
            </p>

            <div className="mt-8 rounded-xl border border-[#0D6049]/10 bg-[#F8F7F1] p-5">
              <p className="text-sm font-semibold leading-7 text-[#0D6049]">
                {t.callout}
              </p>
            </div>
          </div>

          {/* Learning Principles */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute bottom-8 start-7 top-8 hidden w-px bg-[#0D6049]/15 sm:block"
            />

            <div className="space-y-5">
              {learningPrinciples.map((principle) => {
                const Icon = principle.icon;

                return (
                  <article
                    key={principle.number}
                    className="relative rounded-2xl border border-[#E8ECE8] bg-white p-6 transition-all duration-300 hover:border-[#0D6049]/20 hover:shadow-md sm:p-7"
                  >
                    <div className="flex items-start gap-4 sm:gap-6">
                      <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0D6049]/[0.07]">
                        <Icon
                          className="h-6 w-6 text-[#0D6049]"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-xs font-bold tracking-widest text-[#B0891B]">
                            {principle.number}
                          </span>

                          <h3 className="text-lg font-bold text-[#202B26] sm:text-xl">
                            {principle.title}
                          </h3>
                        </div>

                        <p className="mt-3 text-sm leading-7 text-[#626D67] sm:text-base">
                          {principle.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
