"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  getEnabledPaymentMethods,
  isProviderEnabled,
} from "@/lib/payments/methods";
import { initializePaystackTransaction } from "@/lib/payments/paystack";
import { initializeFlutterwaveTransaction } from "@/lib/payments/flutterwave";

export interface CheckoutInitResult {
  ok: boolean;
  authorizationUrl?: string;
  message?: string;
}

export interface ManualSubmissionResult {
  ok: boolean;
  message?: string;
}

const ALLOWED_RECEIPT_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

function getAppOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.AUTH_URL?.trim() ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

async function loadAuthorizedInvoiceForPayment(
  invoiceId: string,
  profileId: string,
  role: string,
) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: {
      id: true,
      reference: true,
      title: true,
      description: true,
      userId: true,
      parentId: true,
      studentId: true,
      amountMinor: true,
      amountPaidMinor: true,
      currency: true,
      status: true,
    },
  });

  if (!invoice) {
    return { error: "Invoice not found." as const };
  }

  let isAuthorized =
    invoice.userId === profileId ||
    invoice.parentId === profileId ||
    invoice.studentId === profileId;

  if (!isAuthorized && role === "PARENT" && invoice.studentId) {
    const link = await prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId: profileId,
          studentId: invoice.studentId,
        },
      },
      select: { id: true },
    });
    isAuthorized = Boolean(link);
  }

  if (!isAuthorized) {
    return { error: "You are not authorized to pay this invoice." as const };
  }

  if (invoice.status === "PAID" || invoice.status === "CANCELLED") {
    return { error: "This invoice is already settled or closed." as const };
  }

  const remainingMinor = Math.max(
    0,
    invoice.amountMinor - invoice.amountPaidMinor,
  );
  if (remainingMinor <= 0) {
    return { error: "No balance remaining on this invoice." as const };
  }

  return { invoice, remainingMinor };
}

export async function startOnlineCheckoutAction(input: {
  invoiceId: string;
  provider: "PAYSTACK" | "FLUTTERWAVE";
}): Promise<CheckoutInitResult> {
  const session = await requireVerifiedPortalAccess(
    ["PARENT", "STUDENT"],
    "Payments",
  );

  const methods = await getEnabledPaymentMethods();
  if (!isProviderEnabled(methods, input.provider)) {
    return {
      ok: false,
      message: "This payment method is currently disabled by the academy.",
    };
  }

  const loaded = await loadAuthorizedInvoiceForPayment(
    input.invoiceId,
    session.profile.id,
    session.profile.role,
  );
  if ("error" in loaded) {
    return { ok: false, message: loaded.error };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.authUserId },
    select: { email: true },
  });
  if (!user?.email) {
    return { ok: false, message: "Account email is missing." };
  }

  const prefix = input.provider === "PAYSTACK" ? "PSK" : "FLW";
  const reference = `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  await prisma.paymentTransaction.create({
    data: {
      invoiceId: loaded.invoice.id,
      actorProfileId: session.profile.id,
      provider: input.provider,
      reference,
      amountMinor: loaded.remainingMinor,
      currency: loaded.invoice.currency,
      status: "PENDING",
    },
  });

  const origin = getAppOrigin();
  const callbackUrl =
    input.provider === "PAYSTACK"
      ? `${origin}/api/payments/callback/paystack?reference=${encodeURIComponent(reference)}`
      : `${origin}/api/payments/callback/flutterwave?tx_ref=${encodeURIComponent(reference)}`;

  try {
    const checkout =
      input.provider === "PAYSTACK"
        ? await initializePaystackTransaction({
            reference,
            amountMinor: loaded.remainingMinor,
            currency: loaded.invoice.currency,
            customerEmail: user.email,
            customerName: session.profile.fullName,
            callbackUrl,
            metadata: {
              invoiceId: loaded.invoice.id,
              actorProfileId: session.profile.id,
            },
          })
        : await initializeFlutterwaveTransaction({
            reference,
            amountMinor: loaded.remainingMinor,
            currency: loaded.invoice.currency,
            customerEmail: user.email,
            customerName: session.profile.fullName,
            callbackUrl,
            metadata: {
              invoiceId: loaded.invoice.id,
              actorProfileId: session.profile.id,
            },
          });

    return {
      ok: true,
      authorizationUrl: checkout.authorizationUrl,
    };
  } catch (err) {
    await prisma.paymentTransaction.updateMany({
      where: { reference, status: "PENDING" },
      data: { status: "FAILED" },
    });
    console.error("[startOnlineCheckoutAction] failed:", err);
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Unable to initialize checkout right now.",
    };
  }
}

export async function submitManualBankTransferAction(input: {
  invoiceId: string;
  receiptStoragePath: string;
  receiptMimeType: string;
  payerNote?: string;
}): Promise<ManualSubmissionResult> {
  const session = await requireVerifiedPortalAccess(
    ["PARENT", "STUDENT"],
    "Payments",
  );

  const methods = await getEnabledPaymentMethods();
  if (!methods.manualBank) {
    return {
      ok: false,
      message: "Manual bank transfer is currently disabled by the academy.",
    };
  }

  const receiptStoragePath = input.receiptStoragePath.trim();
  const receiptMimeType = input.receiptMimeType.trim().toLowerCase();

  if (
    !receiptStoragePath ||
    !receiptStoragePath.startsWith("receipts/") ||
    receiptStoragePath.includes("..")
  ) {
    return {
      ok: false,
      message: "A valid uploaded receipt is required for manual transfers.",
    };
  }

  if (!ALLOWED_RECEIPT_MIME_TYPES.has(receiptMimeType)) {
    return {
      ok: false,
      message: "Receipt must be a JPG, PNG, WebP, or PDF file.",
    };
  }

  const loaded = await loadAuthorizedInvoiceForPayment(
    input.invoiceId,
    session.profile.id,
    session.profile.role,
  );
  if ("error" in loaded) {
    return { ok: false, message: loaded.error };
  }

  const reference = `MNL-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const payerNote = input.payerNote?.trim().slice(0, 300) || null;

  await prisma.$transaction(async (tx) => {
    await tx.paymentTransaction.create({
      data: {
        invoiceId: loaded.invoice.id,
        actorProfileId: session.profile.id,
        provider: "MANUAL_BANK",
        reference,
        amountMinor: loaded.remainingMinor,
        currency: loaded.invoice.currency,
        status: "UNDER_REVIEW",
        receiptStoragePath,
        receiptMimeType,
        payerNote,
      },
    });

    const admins = await tx.profile.findMany({
      where: { role: "ADMIN", isActive: true },
      select: { id: true },
      take: 10,
    });

    for (const admin of admins) {
      await tx.notification.create({
        data: {
          recipientId: admin.id,
          category: "PAYMENT",
          title: "Manual receipt awaiting review",
          body: `Reference ${reference} was uploaded for verification.`,
          href: "/portal/admin/payments",
          idempotencyKey: `manual-receipt:${reference}:${admin.id}`,
        },
      });
    }
  });

  revalidatePath("/portal/parent/payments");
  revalidatePath("/portal/parent/notifications");
  revalidatePath("/portal/admin/payments");

  return {
    ok: true,
    message: `Submitted transfer receipt (${reference}). Awaiting admin verification.`,
  };
}
