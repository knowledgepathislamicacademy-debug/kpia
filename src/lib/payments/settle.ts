import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { dispatchNotificationEmail } from "@/lib/notifications/service";

export interface SettlePaymentResult {
  alreadySettled: boolean;
  invoiceId: string;
  isFullyPaid?: boolean;
  recipientId?: string;
  notificationId?: string;
  reference?: string;
  invoiceTitle?: string;
  amountMinor?: number;
  currency?: string;
}

export async function settlePaymentTransaction(input: {
  reference: string;
  verifiedAmountMinor: number;
  verifiedCurrency: string;
  providerTxId?: string | null;
  rawEventId?: string | null;
  actorProfileId?: string;
  reviewNote?: string | null;
}): Promise<SettlePaymentResult> {
  return prisma.$transaction(
    async (tx) => {
      const payment = await tx.paymentTransaction.findUnique({
        where: { reference: input.reference },
        include: { invoice: true },
      });

      if (!payment) {
        throw new Error("Payment transaction not found.");
      }

      if (payment.status === "SUCCEEDED") {
        return { alreadySettled: true, invoiceId: payment.invoiceId };
      }

      if (
        payment.currency.toUpperCase() !== input.verifiedCurrency.toUpperCase()
      ) {
        throw new Error("Payment currency mismatch.");
      }

      if (input.verifiedAmountMinor < payment.amountMinor) {
        throw new Error("Verified amount is less than expected payment amount.");
      }

      const now = new Date();

      await tx.paymentTransaction.update({
        where: { id: payment.id },
        data: {
          status: "SUCCEEDED",
          providerTxId: input.providerTxId ?? payment.providerTxId,
          rawEventId: input.rawEventId ?? payment.rawEventId,
          verifiedAt: now,
          reviewedById: input.actorProfileId ?? payment.reviewedById,
          reviewedAt: input.actorProfileId ? now : payment.reviewedAt,
          reviewNote: input.reviewNote ?? payment.reviewNote,
        },
      });

      const newPaidMinor = payment.invoice.amountPaidMinor + payment.amountMinor;
      const isFullyPaid = newPaidMinor >= payment.invoice.amountMinor;

      await tx.invoice.update({
        where: { id: payment.invoiceId },
        data: {
          amountPaidMinor: newPaidMinor,
          status: isFullyPaid ? "PAID" : "PARTIALLY_PAID",
          paidAt: isFullyPaid ? now : payment.invoice.paidAt,
        },
      });

      const recipientId =
        payment.invoice.parentId ??
        payment.invoice.userId ??
        payment.invoice.studentId;

      const notification = await tx.notification.create({
        data: {
          recipientId,
          category: "PAYMENT",
          title: isFullyPaid ? "Payment confirmed" : "Partial payment confirmed",
          body: `Your payment reference ${payment.reference} has been verified.`,
          href: payment.invoice.parentId
            ? "/portal/parent/payments"
            : "/portal/student",
          idempotencyKey: `payment-settled:${payment.id}`,
        },
      });

      if (input.actorProfileId) {
        await tx.adminAuditLog.create({
          data: {
            actorProfileId: input.actorProfileId,
            targetProfileId: recipientId,
            action: "PROGRAMME_UPDATED",
            changes: {
              event: "PAYMENT_SETTLED",
              invoiceId: payment.invoiceId,
              paymentTransactionId: payment.id,
              provider: payment.provider,
              amountMinor: payment.amountMinor,
              currency: payment.currency,
            } as Prisma.InputJsonObject,
          },
        });
      }

      return {
        alreadySettled: false,
        invoiceId: payment.invoiceId,
        isFullyPaid,
        recipientId,
        notificationId: notification.id,
        reference: payment.reference,
        invoiceTitle: payment.invoice.title ?? payment.invoice.description,
        amountMinor: payment.amountMinor,
        currency: payment.currency,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 5_000,
      timeout: 10_000,
    },
  );
}

export async function dispatchPaymentConfirmedEmail(
  result: SettlePaymentResult,
): Promise<void> {
  if (
    result.alreadySettled ||
    !result.recipientId ||
    !result.reference ||
    !result.amountMinor ||
    !result.currency
  ) {
    return;
  }

  try {
    const profile = await prisma.profile.findUnique({
      where: { id: result.recipientId },
      select: {
        id: true,
        fullName: true,
        isActive: true,
        user: { select: { email: true, emailVerifiedAt: true } },
      },
    });

    if (
      !profile?.isActive ||
      !profile.user.email ||
      !profile.user.emailVerifiedAt
    ) {
      if (result.notificationId) {
        await prisma.notification.updateMany({
          where: { id: result.notificationId },
          data: { emailStatus: "SKIPPED" },
        });
      }
      return;
    }

    await dispatchNotificationEmail({
      kind: "PAYMENT_CONFIRMED",
      recipientProfileId: profile.id,
      recipientEmail: profile.user.email,
      recipientName: profile.fullName,
      reference: result.reference,
      invoiceTitle: result.invoiceTitle ?? "Tuition invoice",
      amountMinor: result.amountMinor,
      currency: result.currency,
      isFullyPaid: Boolean(result.isFullyPaid),
      notificationId: result.notificationId,
    });
  } catch (err) {
    console.error("[dispatchPaymentConfirmedEmail] failed:", err);
  }
}
