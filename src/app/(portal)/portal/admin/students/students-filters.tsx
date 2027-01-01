"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchInput } from "@/components/dashboard/search-input";

export type StudentFilterValue = "pending-placement" | "unlinked" | "disabled";

export function StudentsFilters({
  filterValue,
}: {
  filterValue?: StudentFilterValue;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const updateFilter = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) {
      params.set("filter", value);
    } else {
      params.delete("filter");
    }
    const qs = params.toString();
    replace(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:grid-cols-[minmax(16rem,1fr)_14rem] sm:items-end">
      <SearchInput
        label="Search students"
        placeholder="Search by learner, email, guardian, or programme..."
      />

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Queue / status
        <select
          value={filterValue ?? ""}
          onChange={(e) => updateFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All learners</option>
          <option value="pending-placement">Pending placement</option>
          <option value="unlinked">No guardian linked</option>
          <option value="disabled">Disabled</option>
        </select>
      </label>
    </div>
  );
}
