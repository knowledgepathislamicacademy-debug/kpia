import Link from "next/link";
import { Download, Receipt, Settings, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { EmptyState } from "@/components/dashboard/empty-state";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { formatMinorAmount } from "@/lib/payments/money";
import { getActiveAcademyBankAccount } from "@/lib/payments/bank-details";
import {
  CreateInvoiceForm,
  ManualPaymentReviewControls,
} from "./payment-admin-forms";

export default function AdminPaymentsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <AdminPaymentsContent />
    </DashboardContentBoundary>
  );
}

async function AdminPaymentsContent() {
  await requireVerifiedPortalAccess(["ADMIN"], "Payments");

  const [bankAccount, students, parents, programmes, invoices, pendingManual] =
    await Promise.all([
      getActiveAcademyBankAccount(),
      prisma.profile.findMany({
        where: { role: "STUDENT", isActive: true },
        orderBy: { fullName: "asc" },
        select: { id: true, fullName: true },
      }),
      prisma.profile.findMany({
        where: { role: "PARENT", isActive: true },
        orderBy: { fullName: "asc" },
        select: { id: true, fullName: true },
      }),
      prisma.programme.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, title: true, feeMinor: true },
      }),
      prisma.invoice.findMany({
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          reference: true,
          title: true,
          description: true,
          amountMinor: true,
          amountPaidMinor: true,
          currency: true,
          status: true,
          dueDate: true,
          user: { select: { fullName: true } },
        },
      }),
      prisma.paymentTransaction.findMany({
        where: {
          provider: "MANUAL_BANK",
          status: { in: ["UNDER_REVIEW", "PENDING"] },
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          reference: true,
          amountMinor: true,
          currency: true,
          status: true,
          payerNote: true,
          receiptStoragePath: true,
          createdAt: true,
          actor: { select: { fullName: true } },
          invoice: { select: { id: true, reference: true, title: true } },
        },
      }),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gold">Finance &amp; ledger</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Payments &amp; reconciliation
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Issue invoices, inspect uploaded transfer receipts, and reconcile
            manual bank payments.
          </p>
        </div>

        <Link
          href="/portal/admin/settings"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:bg-muted"
        >
          <Settings className="size-3.5 text-brand" aria-hidden="true" />
          <span>
            {bankAccount
              ? `${bankAccount.bankName} · ••••${bankAccount.accountNumber.slice(-4)}`
              : "Configure bank account"}
          </span>
        </Link>
      </div>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <Receipt className="size-4 text-brand" aria-hidden="true" />
            Issue invoice
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          <CreateInvoiceForm
            students={students}
            parents={parents}
            programmes={programmes}
          />
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
            Manual bank receipts awaiting review ({pendingManual.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {pendingManual.length ? (
            <ul className="divide-y divide-border/70 text-xs">
              {pendingManual.map((txItem) => (
                <li
                  key={txItem.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      {txItem.invoice.title ?? txItem.invoice.reference ?? "Invoice"}{" "}
                      · {formatMinorAmount(txItem.amountMinor, txItem.currency)}
                    </p>
                    <p className="text-muted-foreground">
                      Ref: <span className="font-mono">{txItem.reference}</span> ·
                      Submitted by {txItem.actor.fullName}
                    </p>
                    {txItem.payerNote ? (
                      <p className="text-muted-foreground">
                        Note: {txItem.payerNote}
                      </p>
                    ) : null}
                    {txItem.receiptStoragePath ? (
                      <a
                        href={`/api/payments/receipts/${txItem.id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand/10 px-3 py-1.5 text-[11px] font-semibold text-brand hover:bg-brand/15"
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        Inspect receipt
                      </a>
                    ) : (
                      <span className="text-[11px] font-medium text-destructive">
                        Missing receipt attachment
                      </span>
                    )}
                  </div>

                  <ManualPaymentReviewControls transactionId={txItem.id} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No pending manual receipts"
              description="Uploaded bank transfer receipts will appear here for verification."
            />
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="text-base">Recent invoices</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {invoices.length ? (
            <ul className="divide-y divide-border/70 text-xs">
              {invoices.map((inv) => (
                <li
                  key={inv.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {inv.title ?? inv.description}{" "}
                      {inv.reference ? (
                        <span className="font-mono text-[11px] text-muted-foreground">
                          ({inv.reference})
                        </span>
                      ) : null}
                    </p>
                    <p className="text-muted-foreground">
                      Billable: {inv.user.fullName} · Paid{" "}
                      {formatMinorAmount(inv.amountPaidMinor, inv.currency)} of{" "}
                      {formatMinorAmount(inv.amountMinor, inv.currency)}
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-foreground">
                    {inv.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5 sm:p-6">
              <EmptyState
                title="No invoices issued yet"
                description="Use the form above to issue your first tuition invoice."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
