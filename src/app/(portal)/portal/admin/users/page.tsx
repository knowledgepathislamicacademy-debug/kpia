import { Suspense } from "react";
import { Users } from "lucide-react";
import type { AccountApprovalStatus, UserRole } from "@/generated/prisma/client";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";
import { UsersFilters } from "@/app/(portal)/portal/admin/users/users-filters";
import { UserAdminRow } from "@/app/(portal)/portal/admin/users/user-admin-row";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { getAdminUsers } from "@/lib/dashboard/data";

const roles: UserRole[] = ["PROSPECT", "ADMIN", "TUTOR", "PARENT", "STUDENT"];
const approvals: AccountApprovalStatus[] = ["PENDING", "APPROVED", "REJECTED"];

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <DashboardContentBoundary cards={1}>
      <AdminUsersContent searchParams={searchParams} />
    </DashboardContentBoundary>
  );
}

async function AdminUsersContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireVerifiedPortalAccess(["ADMIN"], "User accounts");
  const params = await searchParams;

  const roleValue =
    typeof params.role === "string" && roles.includes(params.role as UserRole)
      ? (params.role as UserRole)
      : undefined;
  const approvalValue =
    typeof params.approvalStatus === "string" &&
    approvals.includes(params.approvalStatus as AccountApprovalStatus)
      ? (params.approvalStatus as AccountApprovalStatus)
      : undefined;
  const activeValue =
    params.accountStatus === "active"
      ? true
      : params.accountStatus === "disabled"
        ? false
        : undefined;
  const search = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const requestedPage =
    typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage)
    ? Math.min(10_000, Math.max(1, requestedPage))
    : 1;

  const data = await getAdminUsers({
    search,
    role: roleValue,
    approvalStatus: approvalValue,
    isActive: activeValue,
    page,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            User accounts
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Review verified identities, assign roles, approve accounts, and manage access.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground">
          <Users className="size-4 text-brand" aria-hidden="true" />
          {data.total} accounts
        </span>
      </div>

      <Suspense
        fallback={
          <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
        }
      >
        <UsersFilters
          roleValue={roleValue}
          approvalValue={approvalValue}
          activeValue={activeValue}
        />
      </Suspense>

      {data.users.length ? (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead className="hidden border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-header-group">
              <tr>
                <th scope="col" className="px-4 py-3.5 lg:px-5">
                  Account
                </th>
                <th scope="col" className="px-3 py-3.5 lg:px-4">
                  Verification
                </th>
                <th scope="col" className="px-3 py-3.5 lg:px-4">
                  Role
                </th>
                <th scope="col" className="px-3 py-3.5 lg:px-4">
                  Approval
                </th>
                <th scope="col" className="px-3 py-3.5 lg:px-4">
                  Access
                </th>
                <th scope="col" className="px-4 py-3.5 text-right lg:px-5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {data.users.map((user) => (
                <UserAdminRow
                  key={`${user.id}-${user.role}-${user.approvalStatus}-${String(user.isActive)}`}
                  user={user}
                  isSelf={user.id === session.profile.id}
                />
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No matching accounts"
          description="Try changing your search or filters. This list contains only records currently stored in the academy database."
        />
      )}

      <Suspense fallback={null}>
        <Pagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          label="User list pages"
        />
      </Suspense>
    </div>
  );
}
