"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  label?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  label = "Pagination",
}: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  if (total <= pageSize) return null;

  const buildPageHref = (targetPage: number): string => {
    const params = new URLSearchParams(searchParams.toString());
    if (targetPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(targetPage));
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground shadow-2xs sm:px-5"
    >
      <p>
        Showing <strong className="font-semibold text-foreground">{startItem}</strong>–
        <strong className="font-semibold text-foreground">{endItem}</strong> of{" "}
        <strong className="font-semibold text-foreground">{total}</strong>
      </p>

      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link
            href={buildPageHref(page - 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-background px-3 font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Previous</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-lg border border-border/50 bg-muted/40 px-3 font-semibold text-muted-foreground/60"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Previous</span>
          </span>
        )}

        <span className="px-2 font-medium text-foreground">
          Page {page} of {totalPages}
        </span>

        {page < totalPages ? (
          <Link
            href={buildPageHref(page + 1)}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-background px-3 font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-9 cursor-not-allowed items-center gap-1 rounded-lg border border-border/50 bg-muted/40 px-3 font-semibold text-muted-foreground/60"
          >
            <span>Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
