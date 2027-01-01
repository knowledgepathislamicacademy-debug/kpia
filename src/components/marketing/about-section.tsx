"use client";

import Image from "next/image";

import { Reveal } from "@/components/motion/reveal";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";

export function AboutSection() {
  const { dictionary } = useLocale();
  const t = dictionary.aboutSection;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-border/80 bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left: Academy Introduction */}
          <div className="space-y-6 lg:col-span-6">
            <Reveal>
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-5 w-1 rounded-full bg-gold"
                />

                <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {t.label}
                </span>
              </div>

              <h2
                id="about-heading"
                className="mt-4 max-w-xl text-3xl font-extrabold leading-[1.2] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]"
              >
                {t.headingPrefix}{" "}
                <span className="text-brand">{t.headingHighlight}</span>
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                {t.description}
              </p>
            </Reveal>

            {/* Actions */}
            <Reveal delay={0.14}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <AppLinkButton
                  href="/programmes"
                  variant="primary"
                  size="lg"
                  className="rounded-md"
                >
                  {t.primaryCta}
                </AppLinkButton>

                <AppLinkButton
                  href="/contact"
                  variant="outline"
                  size="lg"
                  className="rounded-md"
                >
                  {t.secondaryCta}
                </AppLinkButton>
              </div>
            </Reveal>
          </div>

          {/* Right: Academy Photography */}
          <div className="lg:col-span-6">
            <Reveal delay={0.1}>
              <div className="relative mx-auto w-full max-w-xl">
                <div
                  aria-hidden="true"
                  className="absolute -bottom-3 -end-3 -z-10 hidden h-40 w-40 rounded-be-[2rem] rounded-ts-[2rem] bg-gold/20 sm:block"
                />

                <div className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-secondary shadow-sm">
                  <Image
                    src="/images/about.webp"
                    alt={t.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
