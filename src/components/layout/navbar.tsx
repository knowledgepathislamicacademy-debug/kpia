"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Check,
  ChevronDown,
  Clock,
  Globe,
  Mail,
  Menu,
  Phone,
  X,
} from "lucide-react";

import type { BrandLogoMode } from "@/components/brand-logo";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";
import { cn } from "@/lib/utils";

function LanguageDropSwitch({ className }: { className?: string }) {
  const { locale, locales, dictionary, isChanging, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeLocale =
    locales.find((item) => item.code === locale) ?? locales[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        disabled={isChanging}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={dictionary.language.switchAria}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:border-brand/50 hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20 disabled:cursor-wait disabled:opacity-60"
      >
        <Globe className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
        <span className="max-w-[76px] truncate">
          {activeLocale?.nativeLabel ?? locale.toUpperCase()}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground transition-transform duration-150",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={dictionary.language.label}
          className="absolute end-0 z-50 mt-2 w-40 origin-top-right rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-black/5"
        >
          {locales.map((item) => {
            const isSelected = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setLocale(item.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-start text-xs font-medium transition-colors",
                  isSelected
                    ? "bg-brand/10 font-semibold text-brand"
                    : "text-foreground hover:bg-muted",
                )}
              >
                <span>{item.nativeLabel}</span>
                {isSelected ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

export function Navbar({
  logoMode = "custom",
  logoVersion = null,
}: {
  logoMode?: BrandLogoMode;
  logoVersion?: string | number | null;
}) {
  void logoMode;
  void logoVersion;

  const pathname = usePathname();
  const { dictionary } = useLocale();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  const navLinks = [
    { href: "/", label: dictionary.nav.home },
    { href: "/about", label: dictionary.nav.about },
    { href: "/programmes", label: dictionary.nav.programmes },
    { href: "/contact", label: dictionary.nav.contact },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isActiveLink = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full">
      {/* Utility Bar */}
      <div
        className={cn(
          "hidden overflow-hidden border-b border-brand/20 bg-brand text-brand-foreground transition-all duration-300 xl:block",
          scrolled
            ? "max-h-0 border-transparent opacity-0"
            : "max-h-10 opacity-100",
        )}
      >
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-6 px-6 text-xs lg:px-8">
          <div className="flex items-center gap-6">
            <a
              href="mailto:admissions@knowledgepathislamicacademy.com"
              className="inline-flex items-center gap-2 text-brand-foreground/90 transition-colors hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-gold" />
              <span>admissions@knowledgepathislamicacademy.com</span>
            </a>

            <a
              href="tel:+2347035826906"
              className="inline-flex items-center gap-2 text-brand-foreground/90 transition-colors hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-gold" />
              <span>+234 703 582 6906</span>
            </a>
          </div>

          <p
            className="shrink-0 font-quran text-sm font-medium text-accent"
            dir="rtl"
          >
            {dictionary.brand.bismillah}
          </p>

          <div className="flex items-center gap-2 text-brand-foreground/90">
            <Clock className="h-3.5 w-3.5 shrink-0 text-gold" />
            <span>{dictionary.brand.utilityTagline}</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div
        className={cn(
          "relative w-full border-b transition-all duration-300",
          scrolled
            ? "border-border bg-card/95 py-2 shadow-sm backdrop-blur-md"
            : "border-border/70 bg-background/95 py-3 backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex min-h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link
            href="/"
            aria-label={`${dictionary.brand.name} - ${dictionary.nav.home}`}
            className="group flex min-w-0 items-center gap-2 rounded-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-2.5"
          >
            <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12 lg:h-14 lg:w-14">
              <Image
                src="/images/logo-kpia.webp"
                alt={`${dictionary.brand.name} logo`}
                fill
                sizes="56px"
                className="object-contain object-left"
              />
            </span>

            <span className="flex min-w-0 flex-col leading-tight">
              <span className="max-w-[160px] truncate text-sm font-bold tracking-tight sm:max-w-none sm:text-base">
                {dictionary.brand.name}
              </span>

              <span className="mt-0.5 max-w-[160px] truncate font-arabic text-[10px] font-medium text-gold sm:max-w-none sm:text-[11px]">
                {dictionary.brand.arabicSubtitle}
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-5 lg:flex xl:gap-7"
          >
            {navLinks.map((link) => {
              const active = isActiveLink(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative whitespace-nowrap py-2 text-sm transition-colors",
                    active
                      ? "font-semibold text-brand"
                      : "font-medium text-muted-foreground hover:text-foreground",
                  )}
                >
                  {link.label}

                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gold"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-3">
            <LanguageDropSwitch />

            <AppLinkButton
              href="/contact"
              variant="primary"
              size="md"
              className="rounded-full px-5 xl:px-7"
            >
              {dictionary.nav.joinNow}
            </AppLinkButton>
          </div>

          {/* Mobile Actions */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <LanguageDropSwitch />

            <button
              type="button"
              onClick={() => setMobileOpen((previous) => !previous)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={
                mobileOpen
                  ? dictionary.nav.closeMenu
                  : dictionary.nav.toggleMenu
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-brand/40 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Panel */}
        <div
          id="mobile-navigation"
          className={cn(
            "absolute inset-x-0 top-full overflow-hidden border-b border-border bg-card shadow-lg transition-all duration-200 lg:hidden",
            mobileOpen
              ? "visible max-h-[85vh] translate-y-0 opacity-100"
              : "invisible max-h-0 -translate-y-2 opacity-0",
          )}
          aria-hidden={!mobileOpen}
        >
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isActiveLink(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    tabIndex={mobileOpen ? 0 : -1}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center rounded-xl px-4 py-3 text-sm transition-colors",
                      active
                        ? "bg-brand/10 font-semibold text-brand"
                        : "font-medium text-foreground hover:bg-secondary",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 grid gap-2 border-t border-border pt-4">
              <AppLinkButton
                href="/contact"
                variant="primary"
                fullWidth
                className="rounded-full py-4"
                onClick={() => setMobileOpen(false)}
              >
                {dictionary.nav.joinNow}
              </AppLinkButton>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <a
                href="mailto:admissions@knowledgepathislamicacademy.com"
                className="inline-flex items-center gap-2 transition-colors hover:text-brand"
              >
                <Mail className="h-3.5 w-3.5 text-brand" />
                admissions@knowledgepathislamicacademy.com
              </a>

              <a
                href="tel:+2349049542360"
                className="inline-flex items-center gap-2 transition-colors hover:text-brand"
              >
                <Phone className="h-3.5 w-3.5 text-brand" />
                +234 (0) 904 954 2360
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
