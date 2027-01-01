"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  Download,
  FileText,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMinorAmount } from "@/lib/payments/money";
import type { EnabledPaymentMethods } from "@/lib/payments/methods";
import type { BankAccountView } from "@/lib/payments/types";
import {
  startOnlineCheckoutAction,
  submitManualBankTransferAction,
} from "./actions";

export interface ParentInvoiceRow {
  id: string;
  reference: string | null;
  title: string | null;
  description: string;
  amountMinor: number;
  amountPaidMinor: number;
  currency: string;
  status: string;
  dueDate: string;
}

export interface ParentTransactionRow {
  id: string;
  invoiceId: string;
  provider: "PAYSTACK" | "FLUTTERWAVE" | "MANUAL_BANK";
  reference: string;
  amountMinor: number;
  currency: string;
  status: string;
  receiptStoragePath: string | null;
  reviewNote: string | null;
  createdAt: string;
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "PAID":
    case "SUCCEEDED":
      return "bg-brand/15 text-brand";
    case "PARTIALLY_PAID":
    case "UNDER_REVIEW":
    case "PENDING":
      return "bg-amber-500/15 text-amber-800 dark:text-amber-300";
    case "FAILED":
    case "REJECTED":
    case "CANCELLED":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-muted text-foreground";
  }
}

export function ParentPaymentsClient({
  invoices,
  transactions,
  methods,
  bankAccount,
}: {
  invoices: ParentInvoiceRow[];
  transactions: ParentTransactionRow[];
  methods: EnabledPaymentMethods;
  bankAccount: BankAccountView | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const payableInvoices = useMemo(
    () =>
      invoices.filter(
        (inv) => inv.status !== "PAID" && inv.status !== "CANCELLED",
      ),
    [invoices],
  );

  const [selectedInvoiceId, setSelectedInvoiceId] = useState(
    payableInvoices[0]?.id ?? "",
  );
  const [selectedMethod, setSelectedMethod] = useState<
    "PAYSTACK" | "FLUTTERWAVE" | "MANUAL_BANK"
  >(() => {
    if (methods.paystack) return "PAYSTACK";
    if (methods.flutterwave) return "FLUTTERWAVE";
    return "MANUAL_BANK";
  });

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [payerNote, setPayerNote] = useState("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const activeInvoice =
    payableInvoices.find((inv) => inv.id === selectedInvoiceId) ??
    payableInvoices[0];

  const remainingMinor = activeInvoice
    ? Math.max(0, activeInvoice.amountMinor - activeInvoice.amountPaidMinor)
    : 0;

  const summary = useMemo(() => {
    const currency = invoices[0]?.currency ?? "NGN";
    let totalBilled = 0;
    let totalPaid = 0;
    let outstanding = 0;

    for (const inv of invoices) {
      totalBilled += inv.amountMinor;
      totalPaid += inv.amountPaidMinor;
      if (inv.status !== "PAID" && inv.status !== "CANCELLED") {
        outstanding += Math.max(0, inv.amountMinor - inv.amountPaidMinor);
      }
    }

    const underReviewCount = transactions.filter(
      (t) => t.status === "UNDER_REVIEW",
    ).length;

    return { currency, totalBilled, totalPaid, outstanding, underReviewCount };
  }, [invoices, transactions]);

  const anyMethodEnabled =
    methods.paystack || methods.flutterwave || methods.manualBank;
  const busy = pending || uploadingReceipt;

  async function handleCopyAccount() {
    if (!bankAccount?.accountNumber) return;
    try {
      await navigator.clipboard.writeText(bankAccount.accountNumber);
      setCopiedAccount(true);
      toast.success("Account number copied.");
      setTimeout(() => setCopiedAccount(false), 2000);
    } catch {
      toast.error("Could not copy account number.");
    }
  }

  function handleOnlinePay(provider: "PAYSTACK" | "FLUTTERWAVE") {
    if (!activeInvoice) {
      toast.error("Select an open invoice first.");
      return;
    }

    startTransition(async () => {
      const res = await startOnlineCheckoutAction({
        invoiceId: activeInvoice.id,
        provider,
      });
      if (res.ok && res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
      } else {
        toast.error(res.message ?? "Could not start checkout.");
      }
    });
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeInvoice) {
      toast.error("Select an open invoice first.");
      return;
    }
    if (!receiptFile) {
      toast.error("Please attach your bank transfer receipt before submitting.");
      return;
    }

    setUploadingReceipt(true);
    try {
      const uploadBody = new FormData();
      uploadBody.set("invoiceId", activeInvoice.id);
      uploadBody.set("receipt", receiptFile);

      const uploadRes = await fetch("/api/payments/receipts/upload", {
        method: "POST",
        body: uploadBody,
      });
      const uploadJson = (await uploadRes.json()) as {
        storagePath?: string;
        mimeType?: string;
        error?: string;
      };

      if (!uploadRes.ok || !uploadJson.storagePath || !uploadJson.mimeType) {
        toast.error(uploadJson.error ?? "Receipt upload failed.");
        return;
      }

      startTransition(async () => {
        const res = await submitManualBankTransferAction({
          invoiceId: activeInvoice.id,
          receiptStoragePath: uploadJson.storagePath!,
          receiptMimeType: uploadJson.mimeType!,
          payerNote,
        });
        if (res.ok) {
          toast.success(res.message ?? "Receipt submitted for review.");
          setReceiptFile(null);
          setPayerNote("");
          router.refresh();
        } else {
          toast.error(res.message ?? "Could not submit manual transfer.");
        }
      });
    } finally {
      setUploadingReceipt(false);
    }
  }

  const paidPercent =
    activeInvoice && activeInvoice.amountMinor > 0
      ? Math.min(
          100,
          Math.round(
            (activeInvoice.amountPaidMinor / activeInvoice.amountMinor) * 100,
          ),
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* KPI summary strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Total billed
            </p>
            <p className="mt-1 text-xl font-bold text-foreground">
              {formatMinorAmount(summary.totalBilled, summary.currency)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Total settled
            </p>
            <p className="mt-1 text-xl font-bold text-brand">
              {formatMinorAmount(summary.totalPaid, summary.currency)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Outstanding balance
            </p>
            <p className="mt-1 text-xl font-bold text-foreground">
              {formatMinorAmount(summary.outstanding, summary.currency)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Receipts under review
            </p>
            <p className="mt-1 text-xl font-bold text-foreground">
              {summary.underReviewCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Checkout composer + invoice summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-border/80 shadow-sm lg:col-span-7">
          <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
            <CardTitle className="text-base">Make a payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-5 sm:p-6">
            {!anyMethodEnabled ? (
              <p className="text-sm text-muted-foreground">
                Online and manual payment methods are temporarily paused by the
                academy.
              </p>
            ) : !activeInvoice ? (
              <p className="text-sm text-muted-foreground">
                You have no outstanding invoices to pay.
              </p>
            ) : (
              <>
                <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                  Invoice to settle
                  <select
                    value={activeInvoice.id}
                    onChange={(e) => setSelectedInvoiceId(e.target.value)}
                    disabled={busy}
                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
                  >
                    {payableInvoices.map((inv) => {
                      const balance = Math.max(
                        0,
                        inv.amountMinor - inv.amountPaidMinor,
                      );
                      return (
                        <option key={inv.id} value={inv.id}>
                          {inv.title ?? inv.description} — Balance{" "}
                          {formatMinorAmount(balance, inv.currency)}
                        </option>
                      );
                    })}
                  </select>
                </label>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Payment method
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {methods.paystack ? (
                      <button
                        type="button"
                        onClick={() => setSelectedMethod("PAYSTACK")}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                          selectedMethod === "PAYSTACK"
                            ? "bg-brand text-brand-foreground"
                            : "border border-border bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        <CreditCard className="size-3.5" aria-hidden="true" />
                        Paystack
                      </button>
                    ) : null}

                    {methods.flutterwave ? (
                      <button
                        type="button"
                        onClick={() => setSelectedMethod("FLUTTERWAVE")}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                          selectedMethod === "FLUTTERWAVE"
                            ? "bg-brand text-brand-foreground"
                            : "border border-border bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        <CreditCard className="size-3.5" aria-hidden="true" />
                        Flutterwave
                      </button>
                    ) : null}

                    {methods.manualBank ? (
                      <button
                        type="button"
                        onClick={() => setSelectedMethod("MANUAL_BANK")}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                          selectedMethod === "MANUAL_BANK"
                            ? "bg-brand text-brand-foreground"
                            : "border border-border bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        <Building2 className="size-3.5" aria-hidden="true" />
                        Manual bank transfer
                      </button>
                    ) : null}
                  </div>
                </div>

                {selectedMethod === "PAYSTACK" && methods.paystack ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/25 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-semibold text-foreground">
                        Paystack checkout
                      </p>
                      <p className="text-muted-foreground">
                        Card, bank transfer, or USSD. Verified server-side before
                        crediting.
                      </p>
                    </div>
                    <Button
                      type="button"
                      disabled={busy}
                      onClick={() => handleOnlinePay("PAYSTACK")}
                      className="shrink-0"
                    >
                      {busy ? "Redirecting…" : "Pay with Paystack"}
                    </Button>
                  </div>
                ) : null}

                {selectedMethod === "FLUTTERWAVE" && methods.flutterwave ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-muted/25 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5 text-xs">
                      <p className="font-semibold text-foreground">
                        Flutterwave checkout
                      </p>
                      <p className="text-muted-foreground">
                        Cards, bank rails, and supported regional methods with
                        API verification.
                      </p>
                    </div>
                    <Button
                      type="button"
                      disabled={busy}
                      onClick={() => handleOnlinePay("FLUTTERWAVE")}
                      className="shrink-0"
                    >
                      {busy ? "Redirecting…" : "Pay with Flutterwave"}
                    </Button>
                  </div>
                ) : null}

                {selectedMethod === "MANUAL_BANK" && methods.manualBank ? (
                  <form
                    onSubmit={handleManualSubmit}
                    className="space-y-4 rounded-xl border border-border/70 bg-muted/25 p-4"
                  >
                    {bankAccount ? (
                      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/70 bg-background p-3.5 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-foreground">
                            {bankAccount.bankName} ·{" "}
                            <span className="font-mono">
                              {bankAccount.accountNumber}
                            </span>
                          </p>
                          <p className="text-muted-foreground">
                            Account name: {bankAccount.accountName}
                          </p>
                          {bankAccount.instructions ? (
                            <p className="text-muted-foreground">
                              {bankAccount.instructions}
                            </p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-muted/50 px-2.5 text-[11px] font-semibold text-foreground hover:bg-muted"
                        >
                          {copiedAccount ? (
                            <Check className="size-3.5 text-brand" aria-hidden="true" />
                          ) : (
                            <Copy className="size-3.5" aria-hidden="true" />
                          )}
                          {copiedAccount ? "Copied" : "Copy account"}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-destructive">
                        Academy bank account details have not been configured yet.
                      </p>
                    )}

                    <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                      Upload transfer receipt (required — JPG, PNG, WebP, or PDF)
                      <input
                        type="file"
                        required
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        disabled={busy || !bankAccount}
                        onChange={(e) =>
                          setReceiptFile(e.target.files?.[0] ?? null)
                        }
                        className="rounded-xl border border-input bg-background p-2 text-xs text-foreground"
                      />
                      {receiptFile ? (
                        <span className="text-[11px] font-normal text-foreground">
                          Selected: {receiptFile.name}
                        </span>
                      ) : null}
                    </label>

                    <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                      Transfer reference / note (optional)
                      <input
                        type="text"
                        maxLength={300}
                        value={payerNote}
                        onChange={(e) => setPayerNote(e.target.value)}
                        disabled={busy || !bankAccount}
                        placeholder="e.g. NIP ref 000123456"
                        className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
                      />
                    </label>

                    <Button
                      type="submit"
                      disabled={busy || !bankAccount || !receiptFile}
                      className="gap-1.5"
                    >
                      <Upload className="size-4" aria-hidden="true" />
                      {uploadingReceipt
                        ? "Uploading receipt…"
                        : pending
                          ? "Submitting…"
                          : "Submit transfer for review"}
                    </Button>
                  </form>
                ) : null}
              </>
            )}
          </CardContent>
        </Card>

        {/* Selected invoice summary */}
        <Card className="rounded-2xl border-border/80 shadow-sm lg:col-span-5">
          <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
            <CardTitle className="inline-flex items-center gap-2 text-base">
              <FileText className="size-4 text-brand" aria-hidden="true" />
              Invoice summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5 text-xs sm:p-6">
            {activeInvoice ? (
              <>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {activeInvoice.title ?? activeInvoice.description}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {activeInvoice.reference ?? activeInvoice.id}
                  </p>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
                  <p className="text-[11px] text-muted-foreground">
                    Amount due now
                  </p>
                  <p className="mt-0.5 text-2xl font-bold text-foreground">
                    {formatMinorAmount(remainingMinor, activeInvoice.currency)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>
                      Paid{" "}
                      {formatMinorAmount(
                        activeInvoice.amountPaidMinor,
                        activeInvoice.currency,
                      )}
                    </span>
                    <span>{paidPercent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand transition-all"
                      style={{ width: `${paidPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
                  <span>Due date</span>
                  <span className="font-medium text-foreground">
                    {new Date(activeInvoice.dueDate).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">
                All issued invoices are settled.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Invoices ledger */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="text-base">Invoices</CardTitle>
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
                      {inv.title ?? inv.description}
                    </p>
                    <p className="text-muted-foreground">
                      {inv.reference ? `${inv.reference} · ` : ""}
                      Paid {formatMinorAmount(inv.amountPaidMinor, inv.currency)}{" "}
                      of {formatMinorAmount(inv.amountMinor, inv.currency)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadgeClass(
                      inv.status,
                    )}`}
                  >
                    {inv.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted-foreground sm:p-6">
              No invoices have been issued to your account yet.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Payment history */}
      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/70 px-5 py-4 sm:px-6">
          <CardTitle className="inline-flex items-center gap-2 text-base">
            <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
            Payment history
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length ? (
            <ul className="divide-y divide-border/70 text-xs">
              {transactions.map((txItem) => (
                <li
                  key={txItem.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6"
                >
                  <div className="space-y-0.5">
                    <p className="font-semibold text-foreground">
                      {txItem.provider.replace("_", " ")} ·{" "}
                      {formatMinorAmount(txItem.amountMinor, txItem.currency)}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {txItem.reference}
                    </p>
                    {txItem.reviewNote ? (
                      <p className="text-muted-foreground">
                        Note: {txItem.reviewNote}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    {txItem.receiptStoragePath ? (
                      <a
                        href={`/api/payments/receipts/${txItem.id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand/15"
                      >
                        <Download className="size-3" aria-hidden="true" />
                        Receipt
                      </a>
                    ) : null}
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadgeClass(
                        txItem.status,
                      )}`}
                    >
                      {txItem.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-muted-foreground sm:p-6">
              No payment attempts recorded yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
