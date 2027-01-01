import { BookOpen, Clock, Mail, MessageCircle } from "lucide-react";

import { SectionLabel } from "@/components/marketing/section-label";
import { AppLinkButton } from "@/components/ui/app-button";

const WHATSAPP_URL =
  "https://wa.me/2349049542360?text=Assalamu%20Alaikum%20Knowledge%20Path%20Islamic%20Academy%2C%20I%20am%20reaching%20out%20during%20scheduled%20maintenance.";

interface MaintenanceViewProps {
  estimatedReturn?: string;
}

export function MaintenanceView({
  estimatedReturn = "Scheduled Academy Update · Back Shortly",
}: MaintenanceViewProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-gradient-to-b from-background via-background to-secondary/50 text-foreground">
      {/* Top Brand Header */}
      <header className="border-b border-border/80 bg-card/90">
        <div className="mx-auto flex max-w-5xl items-center flex-col md:flex-row justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-2xs">
              <BookOpen className="h-5 w-5" />
            </span>
            <div className="flex flex-col leading-none">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-foreground">
                  Knowledge Path Islamic Academy
                </span>
                <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-accent-foreground">
                  KPIA
                </span>
              </div>
              <span className="mt-1 font-arabic text-xs font-medium text-gold">
                Knowledge Path Islamic Academy
              </span>
            </div>
          </div>

          <div
            className=" font-quran text-base font-semibold text-brand sm:inline-block mt-6 md:mt-0"
            dir="rtl"
          >
            وَقُل رَّبِّ زِدْنِي عِلْمًا
          </div>
        </div>
      </header>

      {/* Main Centered Maintenance Card */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-14 sm:px-6 lg:px-8">
        <div className="w-full rounded-3xl border border-gold/35 bg-card p-7 text-center shadow-sm sm:p-12">
          <SectionLabel>Scheduled Maintenance</SectionLabel>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            We&apos;re Refining{" "}
            <span className="text-brand">Knowledge Path Islamic Academy</span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            We are performing brief updates to keep classes, schedules, and
            student &amp; parent tools running smoothly. Thank you for your
            patience.
          </p>

          {/* Status Pill */}
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground">
            <Clock className="h-4 w-4 text-gold" />
            <span>{estimatedReturn}</span>
          </div>

          {/* Direct Support Actions */}
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground shadow-xs transition-colors hover:bg-brand/90 sm:text-base"
            >
              <MessageCircle className="h-4 w-4 text-gold" />
              <span>Message on WhatsApp</span>
            </a>

            <AppLinkButton
              href="mailto:admissions@knowledgepathislamicacademy.com"
              variant="outline"
              size="lg"
              className="rounded-full"
            >
              <Mail className="h-4 w-4 text-brand" />
              <span>Email Admissions</span>
            </AppLinkButton>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-border/80 bg-card py-5 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          &copy; 2026 Knowledge Path Islamic Academy (KPIA). All rights
          reserved.
        </div>
      </footer>
    </div>
  );
}
