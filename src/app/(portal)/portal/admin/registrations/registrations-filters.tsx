"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchInput } from "@/components/dashboard/search-input";
import type { RegistrationStatus } from "@/generated/prisma/client";

const VALID_STATUSES: RegistrationStatus[] = [
  "PENDING_REVIEW",
  "APPROVED",
  "WAITLISTED",
  "REJECTED",
  "CANCELLED",
];

export function RegistrationsFilters({
  statusFilter,
}: {
  statusFilter?: RegistrationStatus;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    if (value) {
      params.set("status", value);
    } else {
      params.delete("status");
    }
    const queryString = params.toString();
    replace(queryString ? `${pathname}?${queryString}` : pathname);
  };

  return (
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:grid-cols-[minmax(16rem,1fr)_14rem] sm:items-end">
      <SearchInput
        label="Search registrations"
        placeholder="Search by learner, applicant, email, or programme..."
      />

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Review status
        <select
          value={statusFilter ?? ""}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All statuses</option>
          {VALID_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
