import Link from "next/link";
import { ArrowRight, BookOpen, Compass, Home, PhoneCall } from "lucide-react";
import { AppLinkButton } from "@/components/ui/app-button";

const QUICK_LINKS = [
  { href: "/about", label: "About the Academy", icon: Compass },
  { href: "/programmes", label: "Explore Programmes", icon: BookOpen },
  { href: "/contact", label: "Book a Free Trial", icon: PhoneCall },
];

export default function MarketingNotFound() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-4xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <div className="w-full rounded-3xl border border-border/80 bg-card p-8 shadow-sm sm:p-12">
        <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
          404 · Page not found
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          This page isn&apos;t on the path
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          The link you followed may be outdated, moved, or mistyped. Head back to
          the homepage or jump straight into our programmes and admissions desk.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <AppLinkButton href="/" variant="primary" size="md" className="rounded-full px-6">
            <Home className="mr-2 size-4" aria-hidden="true" />
            Back to Home
          </AppLinkButton>
          <AppLinkButton href="/programmes" variant="outline" size="md" className="rounded-full px-6">
            View Programmes
          </AppLinkButton>
        </div>

        <div className="mt-9 grid gap-3 border-t border-border/70 pt-7 text-left sm:grid-cols-3">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between rounded-2xl border border-border/70 bg-background px-4 py-3.5 text-sm font-medium text-foreground transition-colors hover:border-brand/50 hover:bg-muted/40"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="size-4 text-brand" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <ArrowRight
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
