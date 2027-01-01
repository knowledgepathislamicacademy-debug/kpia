"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from "lucide-react";

import { useLocale } from "@/i18n/locale-context";

export interface ContactInfoConfig {
  email: string;
  phoneDisplay: string;
  whatsappNumber: string;
  whatsappUrl: string;
  locationSummary: string;
  scheduleSummary: string;
}

export function ContactInfoCard({ config }: { config: ContactInfoConfig }) {
  const { dictionary } = useLocale();
  const t = dictionary.contactPage.info;

  const contactMethods = [
    {
      icon: Mail,
      title: t.emailLabel,
      value: config.email,
      href: `mailto:${config.email}`,
    },
    {
      icon: Phone,
      title: t.phoneLabel,
      value: config.phoneDisplay,
      href: `tel:${config.whatsappNumber}`,
    },
  ];

  return (
    <aside className="overflow-hidden rounded-2xl bg-brand p-6 text-brand-foreground shadow-sm sm:p-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
          {t.label}
        </span>

        <h2 className="mt-3 text-2xl font-bold leading-tight">{t.heading}</h2>

        <p className="mt-4 text-sm leading-7 text-brand-foreground/75">
          {t.description}
        </p>
      </div>

      <div className="mt-8 space-y-3">
        {contactMethods.map((method) => {
          const Icon = method.icon;

          return (
            <a
              key={method.title}
              href={method.href}
              className="group flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] p-4 transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10">
                <Icon className="h-5 w-5 text-gold" aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-xs text-brand-foreground/65">
                  {method.title}
                </span>
                <span className="mt-1 block break-words text-sm font-semibold">
                  {method.value}
                </span>
              </span>

              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-brand-foreground/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100"
                aria-hidden="true"
              />
            </a>
          );
        })}

        <a
          href={config.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand transition-colors hover:bg-[#F1F0E9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>{t.whatsappCta}</span>
          <ArrowUpRight
            className="h-4 w-4 rtl:-scale-x-100"
            aria-hidden="true"
          />
        </a>
      </div>

      <div className="mt-8 space-y-4 border-t border-white/15 pt-6">
        <div className="flex items-start gap-3">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-gold"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold">{t.locationLabel}</p>
            <p className="mt-1 text-sm leading-6 text-brand-foreground/70">
              {config.locationSummary}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock3
            className="mt-0.5 h-4 w-4 shrink-0 text-gold"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold">{t.scheduleLabel}</p>
            <p className="mt-1 text-sm leading-6 text-brand-foreground/70">
              {config.scheduleSummary}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-7 rounded-xl border border-white/15 bg-white/[0.06] p-4">
        <p className="text-sm leading-6 text-brand-foreground/80">
          {t.portalPrompt}
        </p>

        <Link
          href="/register"
          className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-gold underline-offset-4 hover:underline"
        >
          <span>{t.portalLink}</span>
          <ArrowUpRight
            className="h-4 w-4 rtl:-scale-x-100"
            aria-hidden="true"
          />
        </Link>
      </div>
    </aside>
  );
}
