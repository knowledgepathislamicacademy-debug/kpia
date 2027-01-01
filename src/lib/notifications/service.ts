import "server-only";

import { prisma } from "@/lib/prisma";
import { formatMinorAmount } from "@/lib/payments/money";

export type NotificationEmailEvent =
  | {
      kind: "PAYMENT_CONFIRMED";
      recipientProfileId: string;
      recipientEmail: string;
      recipientName: string;
      reference: string;
      invoiceTitle: string;
      amountMinor: number;
      currency: string;
      isFullyPaid: boolean;
      notificationId?: string;
    }
  | {
      kind: "PAYMENT_REJECTED";
      recipientProfileId: string;
      recipientEmail: string;
      recipientName: string;
      reference: string;
      invoiceTitle: string;
      reviewNote?: string | null;
      notificationId?: string;
    }
  | {
      kind: "INVOICE_OVERDUE";
      recipientProfileId: string;
      recipientEmail: string;
      recipientName: string;
      reference: string;
      invoiceTitle: string;
      balanceMinor: number;
      currency: string;
      dueDateIso: string;
      notificationId?: string;
    };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getAppUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.AUTH_URL?.trim() ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
}

function buildEmailContent(event: NotificationEmailEvent): {
  subject: string;
  html: string;
  text: string;
} {
  const portalUrl = `${getAppUrl()}/portal/parent/payments`;
  const safeName = escapeHtml(event.recipientName);
  const safeRef = escapeHtml(event.reference);
  const safeTitle = escapeHtml(event.invoiceTitle);

  if (event.kind === "PAYMENT_CONFIRMED") {
    const formatted = escapeHtml(
      formatMinorAmount(event.amountMinor, event.currency),
    );
    const heading = event.isFullyPaid
      ? "Payment confirmed & invoice settled"
      : "Partial payment confirmed";

    return {
      subject: `${heading} (${event.reference})`,
      text: `${heading}\n\nAs-salamu alaykum ${event.recipientName},\n\nWe verified ${formatMinorAmount(event.amountMinor, event.currency)} for ${event.invoiceTitle} (Ref: ${event.reference}).\n\nView your ledger: ${portalUrl}`,
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#111827">
          <h2 style="margin:0 0 12px">${escapeHtml(heading)}</h2>
          <p>As-salamu alaykum ${safeName},</p>
          <p>We verified <strong>${formatted}</strong> for <strong>${safeTitle}</strong> (Reference: <code>${safeRef}</code>).</p>
          <p><a href="${escapeHtml(portalUrl)}">Open Payments &amp; Invoices</a></p>
        </div>
      `,
    };
  }

  if (event.kind === "PAYMENT_REJECTED") {
    const noteLine = event.reviewNote
      ? `<p>Reviewer note: ${escapeHtml(event.reviewNote)}</p>`
      : "";
    return {
      subject: `Transfer receipt needs attention (${event.reference})`,
      text: `Transfer receipt not approved\n\nAs-salamu alaykum ${event.recipientName},\n\nYour receipt for ${event.invoiceTitle} (Ref: ${event.reference}) could not be verified.${event.reviewNote ? ` Note: ${event.reviewNote}` : ""}\n\nUpload a new receipt: ${portalUrl}`,
      html: `
        <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#111827">
          <h2 style="margin:0 0 12px">Transfer receipt not approved</h2>
          <p>As-salamu alaykum ${safeName},</p>
          <p>Your manual transfer receipt for <strong>${safeTitle}</strong> (Reference: <code>${safeRef}</code>) was not approved.</p>
          ${noteLine}
          <p><a href="${escapeHtml(portalUrl)}">Re-upload receipt in portal</a></p>
        </div>
      `,
    };
  }

  const formattedBalance = escapeHtml(
    formatMinorAmount(event.balanceMinor, event.currency),
  );
  const formattedDue = escapeHtml(
    new Date(event.dueDateIso).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  );

  return {
    subject: `Reminder: Invoice overdue (${event.reference})`,
    text: `Invoice overdue reminder\n\nAs-salamu alaykum ${event.recipientName},\n\n${event.invoiceTitle} (Ref: ${event.reference}) has an outstanding balance of ${formatMinorAmount(event.balanceMinor, event.currency)} (due ${formattedDue}).\n\nComplete payment: ${portalUrl}`,
    html: `
      <div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.5;color:#111827">
        <h2 style="margin:0 0 12px">Tuition invoice overdue</h2>
        <p>As-salamu alaykum ${safeName},</p>
        <p><strong>${safeTitle}</strong> (Reference: <code>${safeRef}</code>) has an outstanding balance of <strong>${formattedBalance}</strong> (due ${formattedDue}).</p>
        <p><a href="${escapeHtml(portalUrl)}">Pay invoice in portal</a></p>
      </div>
    `,
  };
}

export async function dispatchNotificationEmail(
  event: NotificationEmailEvent,
): Promise<"SENT" | "FAILED" | "SKIPPED"> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.AUTH_EMAIL_FROM?.trim();

  if (!apiKey || !from || !event.recipientEmail.trim()) {
    if (event.notificationId) {
      await prisma.notification.updateMany({
        where: { id: event.notificationId },
        data: { emailStatus: "SKIPPED" },
      });
    }
    return "SKIPPED";
  }

  const content = buildEmailContent(event);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [event.recipientEmail.trim()],
        subject: content.subject,
        html: content.html,
        text: content.text,
      }),
    });

    const status = res.ok ? "SENT" : "FAILED";
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[dispatchNotificationEmail] Resend error:", res.status, errBody);
    }

    if (event.notificationId) {
      await prisma.notification.updateMany({
        where: { id: event.notificationId },
        data: { emailStatus: status },
      });
    }

    return status;
  } catch (err) {
    console.error("[dispatchNotificationEmail] network error:", err);
    if (event.notificationId) {
      await prisma.notification.updateMany({
        where: { id: event.notificationId },
        data: { emailStatus: "FAILED" },
      });
    }
    return "FAILED";
  }
}
