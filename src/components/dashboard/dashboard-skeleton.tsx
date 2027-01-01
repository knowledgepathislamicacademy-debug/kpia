export function DashboardSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading dashboard" className="min-h-screen bg-background">
      <aside aria-hidden="true" className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-card p-4 lg:block">
        <div className="flex items-center gap-3 border-b border-border pb-5"><div className="size-10 animate-pulse rounded-xl bg-muted" /><div className="space-y-2"><div className="h-3 w-28 animate-pulse rounded bg-muted" /><div className="h-2.5 w-20 animate-pulse rounded bg-muted" /></div></div>
        <div className="mt-6 space-y-2">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-10 animate-pulse rounded-xl bg-muted/80" />)}</div>
        <div className="absolute inset-x-4 bottom-4 h-14 animate-pulse rounded-xl bg-muted" />
      </aside>
      <div className="lg:pl-64">
        <header aria-hidden="true" className="flex h-[4.25rem] items-center justify-between border-b border-border px-4 sm:px-6 lg:px-8"><div className="space-y-2"><div className="h-2.5 w-32 animate-pulse rounded bg-muted" /><div className="h-4 w-44 animate-pulse rounded bg-muted" /></div><div className="size-9 animate-pulse rounded-full bg-muted" /></header>
        <main className="mx-auto w-full max-w-[1440px] space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="space-y-2"><div className="h-7 w-52 animate-pulse rounded-lg bg-muted" /><div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted" /></div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: cards }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-2xl border border-border bg-card" />)}</div>
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </main>
      </div>
      <span className="sr-only">Loading dashboard content</span>
    </div>
  );
}
