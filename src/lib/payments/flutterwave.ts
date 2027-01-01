import crypto from "node:crypto";
import { majorToMinor, minorToMajor } from "./money";
import type {
  InitCheckoutInput,
  InitCheckoutResult,
  VerifiedProviderTransaction,
} from "./types";

function getFlutterwaveSecretKey(): string {
  const key = process.env.FLW_SECRET_KEY;
  if (!key) throw new Error("FLW_SECRET_KEY is not configured.");
  return key;
}

export async function initializeFlutterwaveTransaction(
  input: InitCheckoutInput,
): Promise<InitCheckoutResult> {
  const secretKey = getFlutterwaveSecretKey();

  const res = await fetch("https://api.flutterwave.com/v3/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: input.reference,
      amount: minorToMajor(input.amountMinor), // Flutterwave v3 uses major units
      currency: input.currency,
      redirect_url: input.callbackUrl,
      customer: {
        email: input.customerEmail,
        name: input.customerName,
      },
      meta: input.metadata ?? {},
    }),
  });

  const payload = (await res.json()) as {
    status?: string;
    message?: string;
    data?: { link?: string };
  };

  if (!res.ok || payload.status !== "success" || !payload.data?.link) {
    throw new Error(
      payload.message ?? "Could not initialize Flutterwave checkout.",
    );
  }

  return {
    authorizationUrl: payload.data.link,
    reference: input.reference,
  };
}

export async function verifyFlutterwaveTransactionByReference(
  reference: string,
): Promise<VerifiedProviderTransaction> {
  const secretKey = getFlutterwaveSecretKey();

  const res = await fetch(
    `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    },
  );

  const payload = (await res.json()) as {
    status?: string;
    message?: string;
    data?: {
      id?: number | string;
      tx_ref?: string;
      status?: string;
      amount?: number;
      currency?: string;
    };
  };

  if (!res.ok || payload.status !== "success" || !payload.data) {
    throw new Error(
      payload.message ?? "Could not verify Flutterwave transaction.",
    );
  }

  const rawStatus = (payload.data.status ?? "").toLowerCase();
  const status =
    rawStatus === "successful"
      ? "SUCCEEDED"
      : rawStatus === "failed" || rawStatus === "cancelled"
        ? "FAILED"
        : "PENDING";

  return {
    provider: "FLUTTERWAVE",
    reference: payload.data.tx_ref ?? reference,
    providerTxId: payload.data.id != null ? String(payload.data.id) : null,
    status,
    amountMinor:
      typeof payload.data.amount === "number" && payload.data.amount > 0
        ? majorToMinor(payload.data.amount)
        : 0,
    currency: (payload.data.currency ?? "NGN").toUpperCase(),
  };
}

export function verifyFlutterwaveWebhookSignature(
  rawBody: string,
  verifHashHeader: string | null,
  v4SignatureHeader: string | null,
): boolean {
  const secretHash = process.env.FLW_SECRET_HASH;
  if (!secretHash) return false;

  // v4 HMAC-SHA256 base64 signature check
  if (v4SignatureHeader) {
    const expected = crypto
      .createHmac("sha256", secretHash)
      .update(rawBody)
      .digest("base64");
    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(v4SignatureHeader, "utf8");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }

  // v3 verif-hash constant-time check
  if (verifHashHeader) {
    const expectedBuf = Buffer.from(secretHash, "utf8");
    const actualBuf = Buffer.from(verifHashHeader, "utf8");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }

  return false;
}
