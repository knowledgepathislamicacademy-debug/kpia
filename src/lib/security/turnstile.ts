import "server-only";

interface TurnstileVerificationInput {
  token: string;
  expectedAction: string;
  remoteIp?: string;
}

interface TurnstileResponse {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
}

export async function verifyTurnstile({
  token,
  expectedAction,
  remoteIp,
}: TurnstileVerificationInput): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret || !token || token.length > 2048) {
    return false;
  }

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          secret,
          response: token,
          idempotency_key: crypto.randomUUID(),
          ...(remoteIp && remoteIp !== "unknown" ? { remoteip: remoteIp } : {}),
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      console.error("Turnstile Siteverify HTTP error:", response.status);
      return false;
    }

    const result = (await response.json()) as TurnstileResponse;

    if (!result.success) {
      console.warn("Turnstile verification rejected:", result["error-codes"]);
      return false;
    }

    if (result.action && result.action !== expectedAction) {
      console.warn("Turnstile action mismatch:", {
        expected: expectedAction,
        received: result.action,
      });
      return false;
    }

    return true;
  } catch (error) {
    console.error("Turnstile verification request failed:", error);
    return false;
  }
}
