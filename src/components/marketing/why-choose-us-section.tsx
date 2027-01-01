"use client";

import { BookOpenCheck, Clock, Headphones, Users } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/marketing/section-label";
import { useLocale } from "@/i18n/locale-context";

type WhyIconType = "curriculum" | "guided" | "flexible" | "parents";

function WhyIcon({ type }: { type: WhyIconType }) {
  const iconClass = "h-6 w-6 text-gold";

  switch (type) {
    case "guided":
      return <Headphones className={iconClass} strokeWidth={1.75} />;
    case "flexible":
      return <Clock className={iconClass} strokeWidth={1.75} />;
    case "parents":
      return <Users className={iconClass} strokeWidth={1.75} />;
    case "curriculum":
    default:
      return <BookOpenCheck className={iconClass} strokeWidth={1.75} />;
  }
}

export function WhyChooseUsSection() {
  const { dictionary } = useLocale();
  const t = dictionary.whyChooseUs;

  const items: Array<{
    id: WhyIconType;
    title: string;
    description: string;
  }> = [
    { id: "curriculum", ...t.items.curriculum },
    { id: "guided", ...t.items.guided },
    { id: "flexible", ...t.items.flexible },
    { id: "parents", ...t.items.parents },
  ];

  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-choose-us-heading"
      className="border-b border-border/80 bg-secondary/40 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel>{t.label}</SectionLabel>

            <h2
              id="why-choose-us-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
            >
              {t.headingPrefix}{" "}
              <span className="text-brand">{t.headingHighlight}</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t.description}
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.06}>
              <article className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-sm">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/30 bg-brand/10">
                  <WhyIcon type={item.id} />
                </div>

                <h3 className="mt-5 text-base font-bold text-foreground">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
