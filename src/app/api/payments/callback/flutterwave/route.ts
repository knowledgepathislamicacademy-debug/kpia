import { NextRequest, NextResponse } from "next/server";
import { verifyFlutterwaveTransactionByReference } from "@/lib/payments/flutterwave";
import { dispatchPaymentConfirmedEmail, settlePaymentTransaction } from "@/lib/payments/settle";

function getBaseUrl(req: NextRequest): string {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || process.env.AUTH_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return req.nextUrl.origin;
}

export async function GET(req: NextRequest) {
  const baseUrl = getBaseUrl(req);
  const txRef = (
    req.nextUrl.searchParams.get("tx_ref") ||
    req.nextUrl.searchParams.get("txref") ||
    ""
  ).trim();

  if (!txRef) {
    return NextResponse.redirect(
      `${baseUrl}/portal/parent/payments?paymentState=missing_reference`,
    );
  }

  try {
    const verified = await verifyFlutterwaveTransactionByReference(txRef);
    if (verified.status === "SUCCEEDED") {
      const settled = await settlePaymentTransaction({
        reference: verified.reference,
        verifiedAmountMinor: verified.amountMinor,
        verifiedCurrency: verified.currency,
        providerTxId: verified.providerTxId,
      });
      await dispatchPaymentConfirmedEmail(settled);
      return NextResponse.redirect(
        `${baseUrl}/portal/parent/payments?provider=flutterwave&reference=${encodeURIComponent(txRef)}&paymentState=verified`,
      );
    }

    return NextResponse.redirect(
      `${baseUrl}/portal/parent/payments?provider=flutterwave&reference=${encodeURIComponent(txRef)}&paymentState=${verified.status.toLowerCase()}`,
    );
  } catch (err) {
    console.error("[callback/flutterwave] failed:", err);
    return NextResponse.redirect(
      `${baseUrl}/portal/parent/payments?provider=flutterwave&reference=${encodeURIComponent(txRef)}&paymentState=pending_verification`,
    );
  }
}
