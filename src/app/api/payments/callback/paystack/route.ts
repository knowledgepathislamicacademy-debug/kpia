import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackTransaction } from "@/lib/payments/paystack";
import { dispatchPaymentConfirmedEmail, settlePaymentTransaction } from "@/lib/payments/settle";

function getBaseUrl(req: NextRequest): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.AUTH_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return req.nextUrl.origin;
}

export async function GET(req: NextRequest) {
  const baseUrl = getBaseUrl(req);
  const reference = (
    req.nextUrl.searchParams.get("reference") ||
    req.nextUrl.searchParams.get("trxref") ||
    ""
  ).trim();

  if (!reference) {
    return NextResponse.redirect(
      `${baseUrl}/portal/parent/payments?paymentState=missing_reference`,
    );
  }

  try {
    const verified = await verifyPaystackTransaction(reference);
    if (verified.status === "SUCCEEDED") {
      const settled = await settlePaymentTransaction({
        reference: verified.reference,
        verifiedAmountMinor: verified.amountMinor,
        verifiedCurrency: verified.currency,
        providerTxId: verified.providerTxId,
      });
      await dispatchPaymentConfirmedEmail(settled);
      return NextResponse.redirect(
        `${baseUrl}/portal/parent/payments?provider=paystack&reference=${encodeURIComponent(reference)}&paymentState=verified`,
      );
    }

    return NextResponse.redirect(
      `${baseUrl}/portal/parent/payments?provider=paystack&reference=${encodeURIComponent(reference)}&paymentState=${verified.status.toLowerCase()}`,
    );
  } catch (err) {
    console.error("[callback/paystack] failed:", err);
    return NextResponse.redirect(
      `${baseUrl}/portal/parent/payments?provider=paystack&reference=${encodeURIComponent(reference)}&paymentState=pending_verification`,
    );
  }
}
