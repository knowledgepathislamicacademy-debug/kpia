"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchInput } from "@/components/dashboard/search-input";
import type { AccountApprovalStatus, UserRole } from "@/generated/prisma/client";

const ROLES: UserRole[] = ["PROSPECT", "ADMIN", "TUTOR", "PARENT", "STUDENT"];
const APPROVALS: AccountApprovalStatus[] = ["PENDING", "APPROVED", "REJECTED"];

export function UsersFilters({
  roleValue,
  approvalValue,
  activeValue,
}: {
  roleValue?: UserRole;
  approvalValue?: AccountApprovalStatus;
  activeValue?: boolean;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", "1");
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    const queryString = params.toString();
    replace(queryString ? `${pathname}?${queryString}` : pathname);
  };

  return (
    <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xs sm:grid-cols-2 lg:grid-cols-[minmax(16rem,1fr)_11rem_11rem_11rem] lg:items-end">
      <SearchInput
        label="Search accounts"
        placeholder="Search by name or email..."
      />

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Role
        <select
          value={roleValue ?? ""}
          onChange={(e) => updateFilter("role", e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All roles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Approval
        <select
          value={approvalValue ?? ""}
          onChange={(e) => updateFilter("approvalStatus", e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All statuses</option>
          {APPROVALS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
        Account access
        <select
          value={
            activeValue === undefined ? "" : activeValue ? "active" : "disabled"
          }
          onChange={(e) => updateFilter("accountStatus", e.target.value)}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All accounts</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </label>
    </div>
  );
}
