import "server-only";
import { Resend } from "resend";
import { ACADEMY_CONFIG } from "@/config/academy";
import { getAppOrigin } from "@/lib/auth/urls";

export async function sendAuthEmail(to: string, token: string, purpose: "verify" | "reset") {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;
  if (!apiKey || !from) throw new Error("Email delivery is not configured.");
  const link = new URL(purpose === "verify" ? "/verify-email" : "/reset-password", getAppOrigin());
  link.searchParams.set("token", token);
  const subject = purpose === "verify" ? "Verify your KPIA account" : "Reset your KPIA password";
  const action = purpose === "verify" ? "Verify email address" : "Choose a new password";
  const { error } = await new Resend(apiKey).emails.send({
    from, to, subject,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#25332D"><h1>${ACADEMY_CONFIG.brand.fullName}</h1><p>${purpose === "verify" ? "Confirm your email address to complete registration." : "A password reset was requested for your account."}</p><p><a href="${link.toString()}" style="display:inline-block;background:#0D6049;color:white;padding:12px 20px;border-radius:8px;text-decoration:none">${action}</a></p><p>If you did not request this, you can ignore this message.</p></div>`,
    text: `${action}: ${link.toString()}\nIf you did not request this, ignore this email.`,
  });
  if (error) throw new Error("Resend rejected the authentication email.");
}
