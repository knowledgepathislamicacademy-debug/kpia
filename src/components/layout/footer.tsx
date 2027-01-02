"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";

import type { BrandLogoMode } from "@/components/brand-logo";
import { FloatingActions } from "@/components/layout/floating-actions";
import { AppLinkButton } from "@/components/ui/app-button";
import { useLocale } from "@/i18n/locale-context";
import { CurrentYear } from "./current-year";

import { ACADEMY_CONFIG, getWhatsAppUrl } from "@/config/academy";

const WHATSAPP_URL =
  "https://wa.me/2347035826906?text=Assalamu%20Alaikum%20Knowledge%20Path%20Islamic%20Academy%2C%20I%20would%20like%20to%20enquire%20about%20a%20programme.";

function FooterHeading({ children }: { children: ReactNode }) {
  return <h3 className="text-sm font-bold text-foreground">{children}</h3>;
}

export function Footer({
  logoMode = "custom",
  logoVersion = null,
}: {
  logoMode?: BrandLogoMode;
  logoVersion?: string | number | null;
}) {
  void logoMode;
  void logoVersion;

  const { dictionary } = useLocale();

  const academyLinks = [
    { href: "/", label: dictionary.footer.linkHome },
    { href: "/about", label: dictionary.footer.linkAbout },
    { href: "/programmes", label: dictionary.footer.linkProgrammes },
    { href: "/contact", label: dictionary.footer.linkContact },
    // { href: "/login", label: "Portal" },
  ];

  return (
    <>
      <footer className="border-t-2 border-gold/35 bg-card text-card-foreground">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          {/* Main Footer Content */}
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
            {/* Academy Information */}

            <div className="space-y-5 sm:col-span-2 lg:col-span-5">
              <Link
                href="/"
                aria-label={`${dictionary.brand.name} - ${dictionary.nav.home}`}
                className="inline-flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full shadow-sm lg:h-16 lg:w-16">
                  <Image
                    src="/images/logo-kpia.webp"
                    alt={`${dictionary.brand.name} logo`}
                    fill
                    sizes="64px"
                    className="object-contain object-left"
                  />
                </span>

                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold tracking-tight">
                      {dictionary.brand.name}
                    </span>

                    <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-accent-foreground">
                      {dictionary.brand.shortName}
                    </span>
                  </span>
                </span>
              </Link>

              <p className="max-w-md text-sm leading-7 text-muted-foreground">
                {dictionary.footer.description}
              </p>

           
            </div>

            {/* Academy Navigation */}
            <div className="lg:col-span-3">
              <FooterHeading>{dictionary.footer.academyHeading}</FooterHeading>

              <ul className="mt-5 space-y-4">
                {academyLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-brand"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Admissions */}
            <div className="sm:col-span-2 lg:col-span-4">
              <div className="rounded-2xl border border-border bg-background p-5 sm:p-6">
                <h3 className="text-base font-bold text-foreground">
                  {dictionary.footer.ctaTitle}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {dictionary.footer.ctaDescription}
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <AppLinkButton
                    href="/contact"
                    variant="primary"
                    size="md"
                    fullWidth
                    className="rounded-lg"
                  >
                    <span>{dictionary.footer.contactAdmissions}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </AppLinkButton>

                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-[#25D366] hover:bg-secondary"
                  >
                    <FaWhatsapp
                      className="h-4 w-4 text-[#25D366]"
                      aria-hidden="true"
                    />
                    <span>{dictionary.footer.whatsappEnquiry}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Academy Motto */}
          <div className="mt-12 flex flex-col items-center justify-center gap-3 border-y border-border/80 py-7 text-center">
            <p
              className="font-quran text-2xl font-semibold leading-relaxed text-brand"
              dir="rtl"
            >
              وَقُل رَّبِّ زِدْنِي عِلْمًا
            </p>

            <p className="text-xs text-muted-foreground">
              {dictionary.footer.mottoTranslation}
            </p>
          </div>

          {/* Copyright */}
          <div className="flex flex-col items-center justify-between gap-3 pt-6 text-center sm:flex-row sm:text-start">
            <p className="text-xs leading-relaxed text-muted-foreground">
              &copy; <CurrentYear /> {dictionary.brand.name} (
              {dictionary.brand.shortName}). {dictionary.footer.rightsReserved}
            </p>

            <p className="text-xs text-muted-foreground">
              {dictionary.footer.developedBy}{" "}
              <a
                href="https://rasheedtolulope.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-foreground transition-colors hover:text-brand"
              >
                Rasheed
              </a>
            </p>
          </div>
        </div>
      </footer>

      <FloatingActions />
    </>
  );
}
