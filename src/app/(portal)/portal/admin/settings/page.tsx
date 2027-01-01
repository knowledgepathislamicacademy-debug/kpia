import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Globe,
  HardDrive,
  UserRound,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { AvatarUploader } from "@/components/dashboard/avatar-uploader";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getActiveAcademyBankAccount } from "@/lib/payments/bank-details";
import { getRawPaymentSettings } from "@/lib/payments/methods";
import { AcademyBankAccountForm } from "@/app/(portal)/portal/admin/settings/bank-account-form";
import { PaymentSettingsForm } from "@/app/(portal)/portal/admin/settings/payment-settings-form";
import {
  ACADEMY_DEFAULTS,
  getIntegrationChecks,
} from "@/app/(portal)/portal/admin/settings/settings-config";
import { LogoUploader } from "./logo-uploader";

const DEFAULT_R2_QUOTA_BYTES = 10 * 1024 * 1024 * 1024; // 10 GB free-tier baseline

function getR2QuotaBytes(): number {
  const rawGb = Number(process.env.R2_STORAGE_QUOTA_GB);
  if (Number.isFinite(rawGb) && rawGb > 0) {
    return Math.round(rawGb * 1024 * 1024 * 1024);
  }
  return DEFAULT_R2_QUOTA_BYTES;
}

function formatStorageSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

export default function AdminSettingsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminSettingsContent />
    </DashboardContentBoundary>
  );
}

async function AdminSettingsContent() {
  const session = await requireVerifiedPortalAccess(["ADMIN"], "Settings");

  const [
    activeProgrammes,
    activeCohorts,
    archivedCohorts,
    pendingPlacements,
    pendingTutors,
    submissionsCount,
    materialsAgg,
    latestLogoAudit,
    bankAccount,
    paymentSettings,
  ] = await Promise.all([
    prisma.programme.count({ where: { isActive: true } }),
    prisma.classGroup.count({ where: { isActive: true } }),
    prisma.classGroup.count({ where: { isActive: false } }),
    prisma.enrollment.count({
      where: { OR: [{ status: "PENDING_PLACEMENT" }, { classGroupId: null }] },
    }),
    prisma.profile.count({
      where: { role: "TUTOR", approvalStatus: "PENDING" },
    }),
    prisma.submission.count(),
    prisma.learningMaterial.aggregate({
      _sum: { sizeBytes: true },
      _count: { id: true },
    }),
    prisma.adminAuditLog.findFirst({
      where: {
        action: "PROGRAMME_UPDATED",
        changes: { path: ["event"], equals: "ACADEMY_LOGO_UPDATED" },
      },
      orderBy: { createdAt: "desc" },
      select: { changes: true, createdAt: true },
    }),
    getActiveAcademyBankAccount(),
    getRawPaymentSettings(),
  ]);

  const logoChanges =
    latestLogoAudit?.changes && typeof latestLogoAudit.changes === "object"
      ? (latestLogoAudit.changes as Record<string, unknown>)
      : null;
  const initialLogoMode =
    logoChanges?.mode === "NAME_ONLY" ? "name-only" : "custom";
  const logoVersion =
    initialLogoMode === "name-only" || !latestLogoAudit?.createdAt
      ? null
      : latestLogoAudit.createdAt.getTime();

  const materialsUsedBytes = materialsAgg._sum.sizeBytes ?? 0;
  const materialsCount = materialsAgg._count.id ?? 0;
  const quotaBytes = getR2QuotaBytes();
  const remainingBytes = Math.max(0, quotaBytes - materialsUsedBytes);
  const usedPercent = Math.min(
    100,
    Math.round((materialsUsedBytes / quotaBytes) * 1000) / 10,
  );
  const isNearQuota = usedPercent >= 80;

  const integrations = getIntegrationChecks();
  const coreReadyCount = integrations
    .filter((i) => i.phase === "Core")
    .reduce((acc, i) => acc + (i.configured ? 1 : 0), 0);
  const coreTotalCount = integrations.filter((i) => i.phase === "Core").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Settings &amp; readiness
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Administrator profile photo, website branding, payment method
            toggles, bank account details, and storage capacity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs">
            <HardDrive className="size-3.5 text-gold" aria-hidden="true" />
            R2: {formatStorageSize(materialsUsedBytes)} /{" "}
            {formatStorageSize(quotaBytes)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs">
            <CheckCircle2 className="size-3.5 text-brand" aria-hidden="true" />
            Core env: {coreReadyCount}/{coreTotalCount}
          </span>
        </div>
      </div>

      {/* Administrator profile & avatar */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <UserRound className="size-4 text-brand" aria-hidden="true" />
            Administrator profile
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-6 p-5 sm:p-6">
          <AvatarUploader
            profileId={session.profile.id}
            fullName={session.profile.fullName}
            initialAvatarPath={session.profile.avatarPath}
          />

          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/70 bg-muted/25 px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <UserAvatar
                profileId={session.profile.id}
                fullName={session.profile.fullName}
                avatarPath={session.profile.avatarPath}
                size="sm"
              />
              <div>
                <p className="font-semibold text-foreground">
                  {session.profile.fullName}
                </p>
                <p className="text-muted-foreground">{session.authEmail}</p>
              </div>
            </div>
            <Link
              href="/portal/admin/audit-logs"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-background px-2.5 font-semibold text-foreground hover:bg-muted"
            >
              <span>Audit logs</span>
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Website branding & logo */}
      {/* <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <Globe className="size-4 text-brand" aria-hidden="true" />
            Website branding &amp; logo
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <LogoUploader
            portalName={ACADEMY_DEFAULTS.portalName}
            initialMode={initialLogoMode}
            initialVersion={logoVersion}
          />
        </CardContent>
      </Card> */}

      {/* Operational counts */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Active programmes
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {activeProgrammes}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Cohorts (active / arch.)
            </p>
            <p className="mt-1 text-2xl font-bold text-brand">
              {activeCohorts}{" "}
              <span className="text-sm font-medium text-muted-foreground">
                / {archivedCohorts}
              </span>
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Pending placements
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {pendingPlacements}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Pending tutors / subs
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {pendingTutors}{" "}
              <span className="text-sm font-medium text-muted-foreground">
                / {submissionsCount}
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* R2 storage capacity & plan headroom */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <HardDrive className="size-4 text-gold" aria-hidden="true" />
            R2 learning materials storage
          </CardTitle>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isNearQuota
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "bg-brand/15 text-brand"
            }`}
          >
            {usedPercent}% used
          </span>
        </CardHeader>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                Used by materials
              </p>
              <p className="mt-1 text-lg font-bold text-foreground">
                {formatStorageSize(materialsUsedBytes)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {materialsCount} {materialsCount === 1 ? "file" : "files"}
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                Remaining before upgrade
              </p>
              <p className="mt-1 text-lg font-bold text-brand">
                {formatStorageSize(remainingBytes)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                of {formatStorageSize(quotaBytes)} quota
              </p>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                Upgrade guidance
              </p>
              <p className="mt-1 text-xs font-semibold text-foreground">
                {isNearQuota
                  ? "Consider upgrading R2 tier soon"
                  : "Healthy headroom available"}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Tutors can delete unused files in Schedule
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  isNearQuota ? "bg-amber-500" : "bg-brand"
                }`}
                style={{ width: `${usedPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Set{" "}
              <code className="font-mono text-foreground">
                R2_STORAGE_QUOTA_GB
              </code>{" "}
              in environment variables if your bucket plan exceeds 10 GB.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Active payment methods (DB-backed) */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <CreditCard className="size-4 text-brand" aria-hidden="true" />
            Active payment methods
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <PaymentSettingsForm initialValues={paymentSettings} />
        </CardContent>
      </Card>

      {/* Academy bank account details (DB-backed) */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <Building2 className="size-4 text-brand" aria-hidden="true" />
            Academy bank account (manual transfer)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <AcademyBankAccountForm
            initialValues={{
              bankName: bankAccount?.bankName ?? "",
              accountName: bankAccount?.accountName ?? "",
              accountNumber: bankAccount?.accountNumber ?? "",
              instructions: bankAccount?.instructions ?? "",
            }}
          />
        </CardContent>
      </Card>

      {/* Academy defaults */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <Globe className="size-4 text-brand" aria-hidden="true" />
            Academy &amp; portal defaults
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 p-5 text-xs sm:grid-cols-2 sm:p-6">
          <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              Academy identity
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {ACADEMY_DEFAULTS.portalName}
            </p>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              Default timezone &amp; currency
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {ACADEMY_DEFAULTS.defaultTimezone} ·{" "}
              {ACADEMY_DEFAULTS.defaultCurrency}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
