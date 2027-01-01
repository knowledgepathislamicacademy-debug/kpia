export interface IntegrationCheck {
  id: string;
  label: string;
  phase: "Core" | "Phase 8" | "Phase 9";
  configured: boolean;
  detail: string;
  envHint: string;
}

export interface PolicyRule {
  id: string;
  title: string;
  enforcement: string;
  detail: string;
  href: string;
  hrefLabel: string;
}

export const ACADEMY_DEFAULTS = {
  portalName: "KPIA",
  defaultTimezone: "Africa/Lagos (WAT, UTC+1)",
  defaultCurrency: "NGN",
  signedDownloadEndpoint: "/api/submissions/[id]/download",
  signedReceiptEndpoint: "/api/payments/receipts/[transactionId]/download",
  signedUrlTtlSeconds: 120,
  prospectPortalStatus: "Deferred until core phases complete",
} as const;

export function getIntegrationChecks(): IntegrationCheck[] {
  return [
    {
      id: "db",
      label: "Primary database (PostgreSQL / Prisma)",
      phase: "Core",
      configured: Boolean(process.env.DATABASE_URL),
      detail: "Profiles, cohorts, placements, submissions, invoices, and audit logs.",
      envHint: "DATABASE_URL",
    },
    {
      id: "auth",
      label: "Session & auth configuration",
      phase: "Core",
      configured: Boolean(
        process.env.AUTH_SECRET ||
          process.env.NEXTAUTH_SECRET ||
          process.env.SESSION_SECRET,
      ),
      detail: "Signs portal cookies and enforces role-gated access.",
      envHint: "AUTH_SECRET",
    },
    {
      id: "r2",
      label: "Object storage (Cloudflare R2)",
      phase: "Core",
      configured: Boolean(
        process.env.CLOUDFLARE_ACCOUNT_ID &&
          process.env.R2_ACCESS_KEY_ID &&
          process.env.R2_SECRET_ACCESS_KEY &&
          process.env.R2_BUCKET_NAME,
      ),
      detail: "Stores learner attachments, voice notes, avatars, and payment receipts.",
      envHint: "R2_BUCKET_NAME + R2 keys",
    },
    {
      id: "paystack",
      label: "Paystack payments & webhooks",
      phase: "Phase 8",
      configured: Boolean(
        process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_WEBHOOK_SECRET,
      ),
      detail: "Server-side payment verification, ledger status, and reconciliation.",
      envHint: "PAYSTACK_SECRET_KEY + PAYSTACK_WEBHOOK_SECRET",
    },
    {
      id: "flutterwave",
      label: "Flutterwave payments & webhooks",
      phase: "Phase 8",
      configured: Boolean(
        process.env.FLW_SECRET_KEY && process.env.FLW_SECRET_HASH,
      ),
      detail: "Alternative checkout rail with v3/v4 webhook verification.",
      envHint: "FLW_SECRET_KEY + FLW_SECRET_HASH",
    },
    {
      id: "resend",
      label: "Resend transactional email",
      phase: "Phase 8",
      configured: Boolean(process.env.RESEND_API_KEY),
      detail: "In-app notification events and daily idempotent reminders.",
      envHint: "RESEND_API_KEY",
    },
    {
      id: "cron",
      label: "Scheduled reminder job auth",
      phase: "Phase 9",
      configured: Boolean(process.env.CRON_SECRET),
      detail: "Protects the single daily idempotent reminder invocation.",
      envHint: "CRON_SECRET",
    },
  ];
}

export const GOVERNANCE_RULES: PolicyRule[] = [
  {
    id: "handovers",
    title: "Append-only tutor handovers",
    enforcement: "Enforced",
    detail:
      "Handovers cannot be edited or deleted; archive cohorts with history instead of hard-deleting.",
    href: "/portal/admin/classes",
    hrefLabel: "Review cohorts",
  },
  {
    id: "submissions",
    title: "Protected submission inspection",
    enforcement: "Enforced",
    detail:
      "Admin oversight inspects voice notes and files via role-checked signed URLs without inline audio playback.",
    href: "/portal/admin/submissions",
    hrefLabel: "Open oversight",
  },
  {
    id: "admin-lock",
    title: "Self-demotion & last-admin lock",
    enforcement: "Serializable TX",
    detail:
      "Prevents an administrator from locking themselves out or removing the last verified active admin.",
    href: "/portal/admin/users?role=ADMIN",
    hrefLabel: "Manage admins",
  },
  {
    id: "audit",
    title: "Immutable admin audit trail",
    enforcement: "Append-only",
    detail:
      "Programmes, payment settings, bank details, and account access mutations record actor and before/after diffs.",
    href: "/portal/admin/audit-logs",
    hrefLabel: "View audit logs",
  },
];
