import crypto from "node:crypto";
import type {
  InitCheckoutInput,
  InitCheckoutResult,
  VerifiedProviderTransaction,
} from "./types";

function getPaystackSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not configured.");
  return key;
}

export async function initializePaystackTransaction(
  input: InitCheckoutInput,
): Promise<InitCheckoutResult> {
  const secretKey = getPaystackSecretKey();

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.customerEmail,
      amount: input.amountMinor, // Paystack expects kobo / minor units
      currency: input.currency,
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata ?? {},
    }),
  });

  const payload = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: { authorization_url?: string; reference?: string; access_code?: string };
  };

  if (!res.ok || !payload.status || !payload.data?.authorization_url) {
    throw new Error(payload.message ?? "Could not initialize Paystack checkout.");
  }

  return {
    authorizationUrl: payload.data.authorization_url,
    reference: payload.data.reference ?? input.reference,
    accessCode: payload.data.access_code,
  };
}

export async function verifyPaystackTransaction(
  reference: string,
): Promise<VerifiedProviderTransaction> {
  const secretKey = getPaystackSecretKey();

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    },
  );

  const payload = (await res.json()) as {
    status?: boolean;
    message?: string;
    data?: {
      id?: number | string;
      status?: string;
      reference?: string;
      amount?: number;
      currency?: string;
    };
  };

  if (!res.ok || !payload.status || !payload.data) {
    throw new Error(payload.message ?? "Could not verify Paystack transaction.");
  }

  const rawStatus = (payload.data.status ?? "").toLowerCase();
  const status =
    rawStatus === "success"
      ? "SUCCEEDED"
      : rawStatus === "failed" || rawStatus === "abandoned"
        ? "FAILED"
        : "PENDING";

  return {
    provider: "PAYSTACK",
    reference: payload.data.reference ?? reference,
    providerTxId: payload.data.id != null ? String(payload.data.id) : null,
    status,
    amountMinor: Number(payload.data.amount ?? 0),
    currency: (payload.data.currency ?? "NGN").toUpperCase(),
  };
}

export function verifyPaystackSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  if (!signatureHeader) return false;
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return false;

  const expected = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signatureHeader, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
