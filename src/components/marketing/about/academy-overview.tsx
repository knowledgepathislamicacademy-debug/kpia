"use client";

import Image from "next/image";
import {
  BookOpenCheck,
  GraduationCap,
  MonitorSmartphone,
  Users,
} from "lucide-react";

import { useLocale } from "@/i18n/locale-context";

export function AcademyOverview() {
  const { dictionary } = useLocale();
  const t = dictionary.aboutPage.overview;

  const overviewHighlights = [
    {
      icon: BookOpenCheck,
      ...t.highlights.quran,
    },
    {
      icon: GraduationCap,
      ...t.highlights.arabic,
    },
    {
      icon: Users,
      ...t.highlights.stages,
    },
    {
      icon: MonitorSmartphone,
      ...t.highlights.portal,
    },
  ];

  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Image */}
          <div className="relative order-2 mx-auto w-full max-w-xl lg:order-1 lg:mx-0">
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#F8F7F1]">
              <Image
                src="/images/hero2.webp"
                alt={t.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div
              aria-hidden="true"
              className="absolute -bottom-4 -end-4 -z-0 h-28 w-28 rounded-2xl bg-[#B0891B]/15 sm:-bottom-5 sm:-end-5 sm:h-36 sm:w-36"
            />
          </div>

          {/* Content */}
          <div className="order-1 lg:order-2">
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

            {/* Learning Highlights */}
            <div className="mt-9 space-y-6">
              {overviewHighlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0D6049]/[0.07]">
                      <Icon
                        className="h-5 w-5 text-[#0D6049]"
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#202B26]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-[#626D67]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
