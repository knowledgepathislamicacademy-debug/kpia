"use client";

import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";

export function CtaSection() {
  const { dictionary } = useLocale();
  const t = dictionary.ctaSection;

  return (
    <section
      id="get-started"
      aria-labelledby="cta-heading"
      className="bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-gold/40 bg-brand px-6 py-12 text-brand-foreground shadow-sm sm:px-12 sm:py-16 lg:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
            />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <h2
                  id="cta-heading"
                  className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl sm:leading-[1.15]"
                >
                  {t.headingPrefix}{" "}
                  <span className="text-gold">{t.headingHighlight}</span>
                </h2>

                <p className="max-w-2xl text-sm leading-relaxed text-brand-foreground/85 sm:text-base">
                  {t.description}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <AppLinkButton
                  href="/contact"
                  variant="gold"
                  size="lg"
                  className="w-full rounded-md sm:w-auto lg:w-full"
                >
                  <span>{t.primaryCta}</span>
                  <ArrowRight
                    className="h-4 w-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </AppLinkButton>

                <AppLinkButton
                  href="/programmes"
                  variant="outline"
                  size="lg"
                  className="w-full rounded-md border-white/30 bg-transparent text-white hover:border-gold hover:bg-white/10 hover:text-white sm:w-auto lg:w-full"
                >
                  <span>{t.secondaryCta}</span>
                </AppLinkButton>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
