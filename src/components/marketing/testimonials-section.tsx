"use client";

import * as React from "react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import "swiper/css";
import "swiper/css/pagination";

import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/marketing/section-label";
import { useLocale } from "@/i18n/locale-context";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

function useIsClient() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  programme: string;
  quote: string;
}

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all duration-200 hover:border-gold/50 hover:shadow-md sm:p-7">
      <div>
        <h3 className="text-base font-bold text-foreground">{item.name}</h3>

        <p className="mt-1 text-xs font-medium text-muted-foreground">
          {item.role}
        </p>

        <blockquote className="mt-6 text-sm leading-relaxed text-foreground/90">
          &ldquo;{item.quote}&rdquo;
        </blockquote>
      </div>

      <div className="mt-6 border-t border-border/70 pt-4">
        <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
          {item.programme}
        </span>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const { dictionary, dir } = useLocale();
  const t = dictionary.testimonials;
  const swiperRef = React.useRef<SwiperType | null>(null);
  const mounted = useIsClient();

  const testimonials: TestimonialItem[] = React.useMemo(
    () => [
      { id: "parent-1", ...t.items.parent1 },
      { id: "parent-2", ...t.items.parent2 },
      { id: "student-1", ...t.items.student1 },
      { id: "parent-3", ...t.items.parent3 },
      { id: "student-2", ...t.items.student2 },
    ],
    [t],
  );

  const isRtl = dir === "rtl";

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-b border-border/80 bg-secondary/40 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel>{t.label}</SectionLabel>

            <h2
              id="testimonials-heading"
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

        <div className="mt-12">
          {mounted ? (
            <Swiper
              key={dir}
              dir={dir}
              modules={[Autoplay, Pagination, A11y]}
              onSwiper={(instance) => {
                swiperRef.current = instance;
              }}
              spaceBetween={24}
              slidesPerView={1}
              breakpoints={{
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              loop={testimonials.length > 3}
              grabCursor
              speed={550}
              autoplay={{
                delay: 4800,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              pagination={{
                clickable: true,
                el: ".kpia-testimonials-pagination",
                bulletClass:
                  "inline-block h-2.5 w-2.5 rounded-full bg-border transition-all duration-300 cursor-pointer",
                bulletActiveClass: "!w-8 !bg-brand",
              }}
              className="!pb-2"
            >
              {testimonials.map((item) => (
                <SwiperSlide key={item.id} className="!h-auto">
                  <TestimonialCard item={item} />
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((item) => (
                <TestimonialCard key={item.id} item={item} />
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-col items-center justify-center gap-5 border-t border-border/70 pt-6 sm:flex-row sm:gap-8">
            <div
              className={cn(
                "kpia-testimonials-pagination flex min-h-3 items-center justify-center gap-2",
                "[&_.swiper-pagination-bullet]:!m-0",
              )}
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => swiperRef.current?.slidePrev()}
                aria-label={t.prevAria}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-brand hover:bg-secondary"
              >
                {isRtl ? (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label={t.nextAria}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-gold bg-gold text-gold-foreground transition-opacity hover:opacity-90"
              >
                {isRtl ? (
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
