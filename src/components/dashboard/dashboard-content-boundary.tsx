import type { ReactNode } from "react";
import { Suspense } from "react";

export function DashboardContentSkeleton({ cards = 2 }: { cards?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading dashboard overview" className="space-y-7">
      <div className="space-y-2">
        <div className="h-3 w-36 animate-pulse rounded bg-muted" />
        <div className="h-8 w-64 max-w-full animate-pulse rounded-lg bg-muted" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className={`grid gap-4 sm:grid-cols-2 ${cards > 2 ? "xl:grid-cols-4" : ""}`}>
        {Array.from({ length: cards }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-2xl border border-border bg-card" />)}
      </div>
      <div className="h-56 animate-pulse rounded-2xl border border-border bg-card" />
      <span className="sr-only">Loading dashboard overview</span>
    </div>
  );
}

export function DashboardContentBoundary({ children, cards = 2 }: { children: ReactNode; cards?: number }) {
  return <Suspense fallback={<DashboardContentSkeleton cards={cards} />}>{children}</Suspense>;
}
