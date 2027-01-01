import "server-only";

import { Resend } from "resend";
import { ACADEMY_CONFIG } from "@/config/academy";

let resendClient: Resend | null = null;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

function getFromAddress(): string {
  return (
    process.env.RESEND_FROM_EMAIL ??
    `${ACADEMY_CONFIG.brand.shortName} <onboarding@resend.dev>`
  );
}

function getPortalRegisterUrl(): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    "http://localhost:3000";
  return `${baseUrl}/register`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderEmailShell({
  preheader,
  title,
  bodyHtml,
}: {
  preheader: string;
  title: string;
  bodyHtml: string;
}) {
  const brandName = escapeHtml(ACADEMY_CONFIG.brand.fullName);
  const shortName = escapeHtml(ACADEMY_CONFIG.brand.shortName);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:24px;background:#f5f4ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#14201c;">
    <span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e3e1d8;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background:#0d6049;color:#ffffff;">
          <div style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#e4be5a;font-weight:700;">${shortName}</div>
          <div style="margin-top:4px;font-size:18px;font-weight:700;">${brandName}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;font-size:14px;line-height:1.65;color:#26332e;">
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px;background:#faf9f5;border-top:1px solid #eceae2;font-size:12px;color:#66736d;">
          ${escapeHtml(ACADEMY_CONFIG.contact.email)} &middot; ${escapeHtml(ACADEMY_CONFIG.contact.phoneDisplay)}
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendRegistrationReceivedEmail(params: {
  to: string;
  applicantName: string;
  studentName: string;
  programmeTitle: string;
}): Promise<{ ok: boolean; error?: string }> {
  const client = getResendClient();
  if (!client) {
    console.warn("[email] RESEND_API_KEY missing; skipped receipt email.");
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const html = renderEmailShell({
    preheader: `Registration received for ${params.studentName}`,
    title: "Registration received",
    bodyHtml: `
      <p style="margin:0 0 12px;">Assalamu Alaikum ${escapeHtml(params.applicantName)},</p>
      <p style="margin:0 0 12px;">We have received your programme registration for <strong>${escapeHtml(params.studentName)}</strong> in <strong>${escapeHtml(params.programmeTitle)}</strong>.</p>
      <p style="margin:0 0 12px;">Our admissions team is reviewing your submission and will communicate the next steps via email or WhatsApp.</p>
      <p style="margin:0;font-size:12px;color:#66736d;">Once follow-up is complete, we will send your portal onboarding link separately.</p>
    `,
  });

  const { error } = await client.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `Registration received · ${params.programmeTitle}`,
    html,
  });

  if (error) {
    console.error("[email] Resend receipt error:", error);
    return { ok: false, error: error.message || "Failed to send email." };
  }

  return { ok: true };
}

export async function sendOnboardingInviteEmail(params: {
  to: string;
  applicantName: string;
  studentName: string;
  programmeTitles: string[];
}): Promise<{ ok: boolean; error?: string }> {
  const client = getResendClient();
  if (!client) {
    console.warn("[email] RESEND_API_KEY missing; skipped onboarding invite.");
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const registerUrl = getPortalRegisterUrl();
  const programmesText =
    params.programmeTitles.length > 0
      ? params.programmeTitles.join(", ")
      : "your selected programme";

  const html = renderEmailShell({
    preheader: `Complete your portal onboarding for ${params.studentName}`,
    title: "Portal onboarding invitation",
    bodyHtml: `
      <p style="margin:0 0 12px;">Assalamu Alaikum ${escapeHtml(params.applicantName)},</p>
      <p style="margin:0 0 12px;">Following up on our admissions conversation, you are ready to onboard into the learning portal for <strong>${escapeHtml(params.studentName)}</strong> (${escapeHtml(programmesText)}).</p>
      <p style="margin:18px 0;">
        <a href="${escapeHtml(registerUrl)}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#0d6049;color:#ffffff;text-decoration:none;font-weight:600;">
          Create Portal Account &amp; Onboard
        </a>
      </p>
      <p style="margin:0;font-size:12px;color:#66736d;">If the button does not open, copy this link: ${escapeHtml(registerUrl)}</p>
    `,
  });

  const { error } = await client.emails.send({
    from: getFromAddress(),
    to: params.to,
    subject: `Portal onboarding link · ${ACADEMY_CONFIG.brand.shortName}`,
    html,
  });

  if (error) {
    console.error("[email] Resend onboarding error:", error);
    return { ok: false, error: error.message || "Failed to send invite." };
  }

  return { ok: true };
}
