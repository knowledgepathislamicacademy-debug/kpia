import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPaystackSignature } from "@/lib/payments/paystack";
import {
  dispatchPaymentConfirmedEmail,
  settlePaymentTransaction,
} from "@/lib/payments/settle";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!verifyPaystackSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: {
    event?: string;
    data?: {
      id?: number | string;
      reference?: string;
      status?: string;
      amount?: number;
      currency?: string;
    };
  };

  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const reference = event.data?.reference?.trim();
  if (!reference) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const providerTxId =
    event.data?.id != null ? String(event.data.id) : null;
  const eventKey = `paystack:${event.event ?? "unknown"}:${providerTxId ?? reference}`;

  try {
    if (event.event === "charge.success") {
      const settled = await settlePaymentTransaction({
        reference,
        verifiedAmountMinor: Number(event.data?.amount ?? 0),
        verifiedCurrency: (event.data?.currency ?? "NGN").toUpperCase(),
        providerTxId,
        rawEventId: eventKey,
      });
      await dispatchPaymentConfirmedEmail(settled);
    } else if (event.event === "charge.failed") {
      await prisma.paymentTransaction.updateMany({
        where: { reference, status: { not: "SUCCEEDED" } },
        data: {
          status: "FAILED",
          providerTxId,
          rawEventId: eventKey,
        },
      });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("[webhooks/paystack] failed:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
