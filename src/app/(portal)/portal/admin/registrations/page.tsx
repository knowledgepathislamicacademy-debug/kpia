import { Suspense } from "react";
import { FileText } from "lucide-react";
import type { RegistrationStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";
import { getAdminRegistrationsPaginated } from "@/lib/dashboard/data";
import { RegistrationsFilters } from "./registrations-filters";
import { RegistrationsTable } from "./registrations-table";

const VALID_STATUSES: RegistrationStatus[] = [
  "PENDING_REVIEW",
  "APPROVED",
  "WAITLISTED",
  "REJECTED",
  "CANCELLED",
];

export default function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <DashboardContentBoundary cards={1}>
      <AdminRegistrationsContent searchParams={searchParams} />
    </DashboardContentBoundary>
  );
}

async function AdminRegistrationsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "";
  const statusFilter = VALID_STATUSES.includes(rawStatus as RegistrationStatus)
    ? (rawStatus as RegistrationStatus)
    : undefined;
  const search = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const requestedPage =
    typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(requestedPage)
    ? Math.min(10_000, Math.max(1, requestedPage))
    : 1;

  const [data, recentOnboardingLogs] = await Promise.all([
    getAdminRegistrationsPaginated({
      search,
      status: statusFilter,
      page,
    }),
    prisma.adminAuditLog.findMany({
      where: { action: "REGISTRATION_REVIEWED" },
      orderBy: { createdAt: "desc" },
      take: 250,
      select: { changes: true, createdAt: true },
    }),
  ]);

  const onboardingSentByKey: Record<string, string> = {};
  for (const log of recentOnboardingLogs) {
    const changes =
      log.changes && typeof log.changes === "object"
        ? (log.changes as Record<string, unknown>)
        : null;
    if (changes?.type !== "ONBOARDING_EMAIL_SENT") continue;

    const email =
      typeof changes.applicantEmail === "string"
        ? changes.applicantEmail.trim().toLowerCase()
        : "";
    const studentName =
      typeof changes.studentName === "string"
        ? changes.studentName.trim().toLowerCase()
        : "";
    const key = `${email}::${studentName}`;
    if (email && studentName && !onboardingSentByKey[key]) {
      onboardingSentByKey[key] =
        typeof changes.sentAt === "string"
          ? changes.sentAt
          : log.createdAt.toISOString();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Programme registrations
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Grouped by learner—review approval status independently from payment state, follow up, and send portal onboarding invites.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm text-muted-foreground">
          <FileText className="size-4 text-brand" aria-hidden="true" />
          {data.total} applications
        </span>
      </div>

      <Suspense
        fallback={
          <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" />
        }
      >
        <RegistrationsFilters statusFilter={statusFilter} />
      </Suspense>

      {data.registrations.length ? (
        <RegistrationsTable
          registrations={data.registrations}
          bundleInvoices={data.bundleInvoices}
          onboardingSentByKey={onboardingSentByKey}
        />
      ) : (
        <EmptyState
          title="No matching programme registrations"
          description="Try adjusting your search or status filter."
        />
      )}

      <Suspense fallback={null}>
        <Pagination
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          label="Registrations list pages"
        />
      </Suspense>
    </div>
  );
}
