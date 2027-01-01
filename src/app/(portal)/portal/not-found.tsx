import Link from "next/link";
import { ArrowLeft, Compass, ExternalLink, FileQuestion } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function PortalNotFound() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center py-8">
      <Card className="w-full max-w-xl rounded-2xl border-border/80 shadow-sm">
        <CardContent className="p-6 text-center sm:p-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <FileQuestion className="size-6" aria-hidden="true" />
          </div>

          <p className="mt-4 text-xs font-semibold tracking-wider text-gold uppercase">
            Portal · 404
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            Workspace page not found
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            That route doesn&apos;t exist or is no longer available in your
            portal navigation.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/portal"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Return to portal</span>
            </Link>

            <Link
              href="/"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ExternalLink className="size-4 text-brand" aria-hidden="true" />
              <span>Main website</span>
            </Link>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
            <Compass className="size-3.5 text-gold" aria-hidden="true" />
            <span>Use the sidebar to switch sections or check permissions.</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
