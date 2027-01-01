import Link from "next/link";
import { Home, LayoutDashboard } from "lucide-react";

export default function RootNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16 text-foreground">
      <div className="w-full max-w-lg rounded-3xl border border-border/80 bg-card p-8 text-center shadow-sm">
        <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The requested address could not be found.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
          >
            <Home className="size-4" aria-hidden="true" />
            <span>Home</span>
          </Link>
          <Link
            href="/portal"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <LayoutDashboard className="size-4 text-brand" aria-hidden="true" />
            <span>Portal</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
