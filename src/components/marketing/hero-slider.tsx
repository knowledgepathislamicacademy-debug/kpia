"use client";

import * as React from "react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import "swiper/css";
import "swiper/css/pagination";

import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";

const emptySubscribe = () => () => {};

function useIsClient() {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

interface HeroSlide {
  id: string;
  pill: string;
  title: string;
  highlight: string;
  description: string;
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
  };
  image: {
    src: string;
    alt: string;
    position?: string;
  };
}

function SlideContent({ slide, index }: { slide: HeroSlide; index: number }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: Hero content */}
      <div className="order-1 space-y-6 lg:col-span-6 lg:space-y-7">

        <div className="inline-flex items-center rounded-full border border-gold/30 bg-gold/10 px-4 py-2 md:hidden">
          <span className="text-xs font-semibold tracking-wide text-brand sm:text-sm">
            {slide.pill}
          </span>
        </div>

        <div className="space-y-4">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
            {slide.title} <span className="text-brand">{slide.highlight}</span>
          </h1>

          <p className="max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            {slide.description}
          </p>
        </div>

        {/* Calls to action */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <AppLinkButton
            href={slide.primaryCta.href}
            variant="primary"
            size="lg"
            className="rounded-full px-7"
          >
            <span>{slide.primaryCta.label}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </AppLinkButton>

          <AppLinkButton
            href={slide.secondaryCta.href}
            variant="outline"
            size="lg"
            className="rounded-full px-7"
          >
            {slide.secondaryCta.label}
          </AppLinkButton>
        </div>
      </div>

      {/* Right: Hero image */}
      <div className="order-2 lg:col-span-6">
        <div className="relative mx-auto w-full max-w-[620px]">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-secondary shadow-lg sm:aspect-[6/5] lg:aspect-[5/4]">
            <img
              src={slide.image.src}
              alt={slide.image.alt}
              className="h-full w-full object-cover"
              style={{
                objectPosition: slide.image.position ?? "center",
              }}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand/15 via-transparent to-transparent"
            />
          </div>

          {/* Subtle brand accent */}
          <div
            aria-hidden="true"
            className="absolute -bottom-3 -end-3 -z-10 h-32 w-32 rounded-be-[2rem] rounded-ts-[2rem] bg-gold/20"
          />
        </div>
      </div>
    </div>
  );
}

export function HeroSlider() {
  const { dictionary, dir } = useLocale();
  const swiperRef = React.useRef<SwiperType | null>(null);
  const mounted = useIsClient();

  const heroSlides: HeroSlide[] = React.useMemo(
    () => [
      {
        id: "academy-introduction",
        pill: dictionary.hero.slides.intro.pill,
        title: dictionary.hero.slides.intro.title,
        highlight: dictionary.hero.slides.intro.highlight,
        description: dictionary.hero.slides.intro.description,
        primaryCta: {
          label: dictionary.hero.slides.intro.primaryCta,
          href: "/programmes",
        },
        secondaryCta: {
          label: dictionary.hero.slides.intro.secondaryCta,
          href: "/contact",
        },
        image: {
          src: "/images/hero3.webp",
          alt: dictionary.hero.slides.intro.imageAlt,
          position: "center",
        },
      },
      {
        id: "quran-learning",
        pill: dictionary.hero.slides.quran.pill,
        title: dictionary.hero.slides.quran.title,
        highlight: dictionary.hero.slides.quran.highlight,
        description: dictionary.hero.slides.quran.description,
        primaryCta: {
          label: dictionary.hero.slides.quran.primaryCta,
          href: "/programmes",
        },
        secondaryCta: {
          label: dictionary.hero.slides.quran.secondaryCta,
          href: "/contact",
        },
        image: {
          src: "/images/hero1.webp",
          alt: dictionary.hero.slides.quran.imageAlt,
          position: "center",
        },
      },
      {
        id: "arabic-learning",
        pill: dictionary.hero.slides.arabic.pill,
        title: dictionary.hero.slides.arabic.title,
        highlight: dictionary.hero.slides.arabic.highlight,
        description: dictionary.hero.slides.arabic.description,
        primaryCta: {
          label: dictionary.hero.slides.arabic.primaryCta,
          href: "/programmes",
        },
        secondaryCta: {
          label: dictionary.hero.slides.arabic.secondaryCta,
          href: "/contact",
        },
        image: {
          src: "/images/hero2.webp",
          alt: dictionary.hero.slides.arabic.imageAlt,
          position: "center",
        },
      },
    ],
    [dictionary],
  );

  const isRtl = dir === "rtl";

  return (
    <section
      aria-label={dictionary.hero.ariaLabel}
      className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-background via-background to-secondary/40 py-12 sm:py-16 lg:py-20"
    >
      {/* Background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -end-20 -top-20 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -start-20 h-72 w-72 rounded-full bg-brand/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {mounted ? (
          <Swiper
            key={dir}
            dir={dir}
            modules={[Autoplay, Pagination, A11y]}
            spaceBetween={24}
            slidesPerView={1}
            loop
            grabCursor
            speed={650}
            autoplay={{
              delay: 6000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            pagination={{
              clickable: true,
              el: ".kpia-hero-pagination",
              bulletClass:
                "inline-block h-2.5 w-2.5 rounded-full bg-border transition-all duration-300 cursor-pointer",
              bulletActiveClass: "!w-8 !bg-brand",
            }}
            a11y={{
              enabled: true,
            }}
            onSwiper={(instance) => {
              swiperRef.current = instance;
            }}
            className="w-full"
          >
            {heroSlides.map((slide, index) => (
              <SwiperSlide key={slide.id}>
                <SlideContent slide={slide} index={index} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <SlideContent slide={heroSlides[0]} index={0} />
        )}

        {/* Slider controls */}
        <div className="mt-10 flex items-center justify-between border-t border-border/70 pt-6">
          {/* Pagination */}
          <div
            className="kpia-hero-pagination flex items-center gap-2"
            aria-label={dictionary.hero.chooseSlideAria}
          />

          {/* Navigation */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label={dictionary.hero.prevSlideAria}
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
              aria-label={dictionary.hero.nextSlideAria}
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
    </section>
  );
}
