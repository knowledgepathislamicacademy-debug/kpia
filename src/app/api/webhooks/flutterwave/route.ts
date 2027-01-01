import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyFlutterwaveTransactionByReference,
  verifyFlutterwaveWebhookSignature,
} from "@/lib/payments/flutterwave";
import {
  dispatchPaymentConfirmedEmail,
  settlePaymentTransaction,
} from "@/lib/payments/settle";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const verifHash = request.headers.get("verif-hash");
  const v4Signature = request.headers.get("flutterwave-signature");

  if (!verifyFlutterwaveWebhookSignature(rawBody, verifHash, v4Signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: {
    event?: string;
    data?: {
      id?: number | string;
      tx_ref?: string;
      status?: string;
    };
  };

  try {
    payload = JSON.parse(rawBody) as typeof payload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const reference = payload.data?.tx_ref?.trim();
  if (!reference) {
    return NextResponse.json({ received: true }, { status: 200 });
  }

  const providerTxId =
    payload.data?.id != null ? String(payload.data.id) : null;
  const eventKey = `flutterwave:${payload.event ?? "unknown"}:${providerTxId ?? reference}`;

  try {
    const verified = await verifyFlutterwaveTransactionByReference(reference);
    if (verified.status === "SUCCEEDED") {
      const settled = await settlePaymentTransaction({
        reference: verified.reference,
        verifiedAmountMinor: verified.amountMinor,
        verifiedCurrency: verified.currency,
        providerTxId: verified.providerTxId ?? providerTxId,
        rawEventId: eventKey,
      });
      await dispatchPaymentConfirmedEmail(settled);
    } else if (verified.status === "FAILED") {
      await prisma.paymentTransaction.updateMany({
        where: { reference, status: { not: "SUCCEEDED" } },
        data: {
          status: "FAILED",
          providerTxId: verified.providerTxId ?? providerTxId,
          rawEventId: eventKey,
        },
      });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("[webhooks/flutterwave] failed:", err);
    return NextResponse.json(
      { error: "Webhook verification failed" },
      { status: 500 },
    );
  }
}
