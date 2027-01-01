"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { parseMajorInputToMinor } from "@/lib/payments/money";
import { dispatchPaymentConfirmedEmail, settlePaymentTransaction } from "@/lib/payments/settle";

export interface AdminPaymentActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

const createInvoiceSchema = z.object({
  studentId: z.string().trim().min(1, "Select a student."),
  parentId: z.string().trim().optional().or(z.literal("")),
  programmeId: z.string().trim().optional().or(z.literal("")),
  title: z.string().trim().min(2, "Invoice title is required.").max(140),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  amountMajor: z.string().trim().min(1, "Enter an amount."),
  currency: z.enum(["NGN", "USD", "GBP"]).default("NGN"),
  dueDate: z.string().trim().min(1, "Select a due date."),
});

export async function createInvoiceAction(
  _previous: AdminPaymentActionState,
  formData: FormData,
): Promise<AdminPaymentActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Payments");

  const parsed = createInvoiceSchema.safeParse({
    studentId: formData.get("studentId"),
    parentId: formData.get("parentId"),
    programmeId: formData.get("programmeId"),
    title: formData.get("title"),
    description: formData.get("description"),
    amountMajor: formData.get("amountMajor"),
    currency: formData.get("currency") || "NGN",
    dueDate: formData.get("dueDate"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid invoice fields.",
    };
  }

  let amountMinor: number;
  try {
    amountMinor = parseMajorInputToMinor(parsed.data.amountMajor);
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Invalid amount.",
    };
  }

  const parsedDueDate = new Date(`${parsed.data.dueDate}T23:59:59.999Z`);
  if (Number.isNaN(parsedDueDate.getTime())) {
    return { status: "error", message: "Invalid due date." };
  }

  const billableUserId = parsed.data.parentId || parsed.data.studentId;
  const reference = `INV-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  try {
    const invoice = await prisma.$transaction(
      async (tx) => {
        const created = await tx.invoice.create({
          data: {
            reference,
            userId: billableUserId,
            studentId: parsed.data.studentId,
            parentId: parsed.data.parentId || null,
            programmeId: parsed.data.programmeId || null,
            title: parsed.data.title,
            description: parsed.data.description || parsed.data.title,
            amountMinor,
            amountPaidMinor: 0,
            currency: parsed.data.currency,
            status: "PENDING",
            dueDate: parsedDueDate,
          },
        });

        await tx.notification.create({
          data: {
            recipientId: billableUserId,
            category: "PAYMENT",
            title: "New invoice issued",
            body: `Invoice ${reference} is ready for review in your payments portal.`,
            href: parsed.data.parentId
              ? "/portal/parent/payments"
              : "/portal/student",
            idempotencyKey: `invoice-issued:${created.id}`,
          },
        });

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: billableUserId,
            action: "PROGRAMME_UPDATED",
            changes: {
              event: "INVOICE_ISSUED",
              invoiceId: created.id,
              reference,
              studentId: parsed.data.studentId,
              amountMinor,
              currency: parsed.data.currency,
            } as Prisma.InputJsonObject,
          },
        });

        return created;
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    revalidatePath("/portal/admin/payments");
    revalidatePath("/portal/parent/payments");

    return {
      status: "success",
      message: `Issued invoice ${invoice.reference}.`,
    };
  } catch (err) {
    console.error("[createInvoiceAction] failed:", err);
    return {
      status: "error",
      message: "Could not issue invoice right now.",
    };
  }
}

export async function reviewManualPaymentAction(input: {
  transactionId: string;
  decision: "APPROVE" | "REJECT";
  reviewNote?: string;
}): Promise<AdminPaymentActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Payments");

  if (!input.transactionId) {
    return { status: "error", message: "Invalid payment transaction." };
  }

  const note = input.reviewNote?.trim().slice(0, 300) || null;

  try {
    const payment = await prisma.paymentTransaction.findUnique({
      where: { id: input.transactionId },
      include: { invoice: true },
    });

    if (!payment || payment.provider !== "MANUAL_BANK") {
      return { status: "error", message: "Manual payment record not found." };
    }

    if (payment.status !== "UNDER_REVIEW" && payment.status !== "PENDING") {
      return {
        status: "error",
        message: `Payment is already ${payment.status.toLowerCase()}.`,
      };
    }

    if (input.decision === "APPROVE") {
      const result = await settlePaymentTransaction({
        reference: payment.reference,
        verifiedAmountMinor: payment.amountMinor,
        verifiedCurrency: payment.currency,
        actorProfileId: actor.profile.id,
        reviewNote: note ?? "Manual receipt verified by admin.",
      });

      await dispatchPaymentConfirmedEmail(result);

      revalidatePath("/portal/admin/payments");
      revalidatePath("/portal/parent/payments");

      return {
        status: "success",
        message: result.alreadySettled
          ? "Payment was already settled."
          : `Approved manual payment ${payment.reference}.`,
      };
    }

    const recipientId =
      payment.invoice.parentId ??
      payment.invoice.userId ??
      payment.invoice.studentId;

    await prisma.$transaction(
      async (tx) => {
        const now = new Date();
        await tx.paymentTransaction.update({
          where: { id: payment.id },
          data: {
            status: "REJECTED",
            reviewedById: actor.profile.id,
            reviewedAt: now,
            reviewNote: note ?? "Receipt could not be verified.",
          },
        });

        await tx.notification.create({
          data: {
            recipientId,
            category: "PAYMENT",
            title: "Manual payment rejected",
            body: `Receipt ${payment.reference} was not approved. Please check your payments portal.`,
            href: payment.invoice.parentId
              ? "/portal/parent/payments"
              : "/portal/student",
            idempotencyKey: `payment-rejected:${payment.id}`,
          },
        });

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: recipientId,
            action: "PROGRAMME_UPDATED",
            changes: {
              event: "MANUAL_PAYMENT_REJECTED",
              invoiceId: payment.invoiceId,
              paymentTransactionId: payment.id,
              reference: payment.reference,
              reviewNote: note ?? "Receipt could not be verified.",
            } as Prisma.InputJsonObject,
          },
        });
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    revalidatePath("/portal/admin/payments");
    revalidatePath("/portal/parent/payments");

    return {
      status: "success",
      message: `Rejected manual payment ${payment.reference}.`,
    };
  } catch (err) {
    console.error("[reviewManualPaymentAction] failed:", err);
    return {
      status: "error",
      message: "Could not process manual payment review.",
    };
  }
}
