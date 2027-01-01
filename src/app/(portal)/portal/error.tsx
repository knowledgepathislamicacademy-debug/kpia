"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PortalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error("[portal] Dashboard segment failed", { digest: error.digest });
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-destructive">Dashboard unavailable</p>
        <h1 className="mt-2 text-xl font-bold">We couldn’t load this page</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please try again. If the problem continues, contact the academy administrator.</p>
        <Button type="button" className="mt-5" onClick={() => window.location.reload()}>Try again</Button>
      </section>
    </main>
  );
}
