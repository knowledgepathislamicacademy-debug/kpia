import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { formatMinorAmount } from "@/lib/payments/money";
import { getActiveAcademyBankAccount } from "@/lib/payments/bank-details";
import { getEnabledPaymentMethods } from "@/lib/payments/methods";
import {
  ParentPaymentsClient,
  type ParentInvoiceRow,
  type ParentTransactionRow,
} from "./parent-payments-client";

type SearchParamValue = string | string[] | undefined;

function readFirstParam(value: SearchParamValue): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (Array.isArray(value)) {
    for (const entry of value) {
      if (typeof entry === "string" && entry.trim()) {
        return entry.trim();
      }
    }
  }
  return null;
}

export default function ParentPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchParamValue>>;
}) {
  return (
    <DashboardContentBoundary cards={2}>
      <ParentPaymentsContent searchParams={searchParams} />
    </DashboardContentBoundary>
  );
}

async function ParentPaymentsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, SearchParamValue>>;
}) {
  const session = await requireVerifiedPortalAccess(["PARENT"], "Payments");
  const params = await searchParams;

  const returnReference =
    readFirstParam(params.reference) ?? readFirstParam(params.trxref);
  const returnPaymentState = readFirstParam(params.paymentState);

  const linkedChildren = await prisma.parentStudent.findMany({
    where: { parentId: session.profile.id },
    select: { studentId: true },
  });
  const childIds = linkedChildren.map((c) => c.studentId);

  const [invoices, bankAccount, methods, returnTx] = await Promise.all([
    prisma.invoice.findMany({
      where: {
        OR: [
          { parentId: session.profile.id },
          { userId: session.profile.id },
          ...(childIds.length ? [{ studentId: { in: childIds } }] : []),
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    getActiveAcademyBankAccount(),
    getEnabledPaymentMethods(),
    returnReference
      ? prisma.paymentTransaction.findFirst({
          where: {
            reference: returnReference,
            OR: [
              { actorProfileId: session.profile.id },
              { invoice: { parentId: session.profile.id } },
              { invoice: { userId: session.profile.id } },
              ...(childIds.length
                ? [{ invoice: { studentId: { in: childIds } } }]
                : []),
            ],
          },
          select: {
            id: true,
            reference: true,
            provider: true,
            amountMinor: true,
            currency: true,
            status: true,
            verifiedAt: true,
            invoice: {
              select: {
                title: true,
                description: true,
                status: true,
                amountPaidMinor: true,
                amountMinor: true,
              },
            },
          },
        })
      : Promise.resolve(null),
  ]);

  const invoiceRows: ParentInvoiceRow[] = invoices.map((inv) => ({
    id: inv.id,
    reference: inv.reference,
    title: inv.title,
    description: inv.description,
    amountMinor: inv.amountMinor,
    amountPaidMinor: inv.amountPaidMinor,
    currency: inv.currency,
    status: inv.status,
    dueDate: inv.dueDate.toISOString(),
  }));

  const transactionRows: ParentTransactionRow[] = invoices.flatMap((inv) =>
    inv.transactions.map((tx) => ({
      id: tx.id,
      invoiceId: tx.invoiceId,
      provider: tx.provider,
      reference: tx.reference,
      amountMinor: tx.amountMinor,
      currency: tx.currency,
      status: tx.status,
      receiptStoragePath: tx.receiptStoragePath,
      reviewNote: tx.reviewNote,
      createdAt: tx.createdAt.toISOString(),
    })),
  );

  const isSuccess = returnTx?.status === "SUCCEEDED";
  const isFailed = returnTx?.status === "FAILED";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Payments &amp; invoices
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Review tuition balances, pay using academy-enabled methods, and track
          settlement history.
        </p>
      </div>

      {returnTx ? (
        <div
          role="status"
          className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${
            isSuccess
              ? "border-brand/30 bg-brand/5"
              : isFailed
                ? "border-destructive/30 bg-destructive/5"
                : "border-border/80 bg-card"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {isSuccess ? (
                <CheckCircle2
                  className="mt-0.5 size-5 shrink-0 text-brand"
                  aria-hidden="true"
                />
              ) : isFailed ? (
                <AlertCircle
                  className="mt-0.5 size-5 shrink-0 text-destructive"
                  aria-hidden="true"
                />
              ) : (
                <Clock
                  className="mt-0.5 size-5 shrink-0 text-gold"
                  aria-hidden="true"
                />
              )}
              <div className="space-y-1 text-xs">
                <p className="text-sm font-bold text-foreground">
                  {isSuccess
                    ? "Payment successful & settled"
                    : isFailed
                      ? "Payment attempt not completed"
                      : "Payment pending verification"}
                </p>
                <p className="text-muted-foreground">
                  {returnTx.invoice.title ?? returnTx.invoice.description} ·{" "}
                  <span className="font-semibold text-foreground">
                    {formatMinorAmount(returnTx.amountMinor, returnTx.currency)}
                  </span>{" "}
                  via {returnTx.provider.replace("_", " ")}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Ref: {returnTx.reference} · Invoice status:{" "}
                  {returnTx.invoice.status}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href="/portal/parent/payments"
                className="inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 font-semibold text-foreground hover:bg-muted"
              >
                Clear banner
              </Link>
              <Link
                href="/portal/parent/notifications"
                className="inline-flex h-8 items-center rounded-lg bg-brand px-3 font-semibold text-brand-foreground hover:bg-brand/90"
              >
                View notifications
              </Link>
            </div>
          </div>
        </div>
      ) : returnPaymentState ? (
        <div
          role="status"
          className="rounded-2xl border border-border/80 bg-card px-4 py-3 text-xs font-medium text-foreground shadow-sm"
        >
          Payment return status: {returnPaymentState.replaceAll("_", " ")}.
        </div>
      ) : null}

      <ParentPaymentsClient
        invoices={invoiceRows}
        transactions={transactionRows}
        methods={methods}
        bankAccount={bankAccount}
      />
    </div>
  );
}
