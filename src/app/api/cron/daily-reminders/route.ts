import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dispatchNotificationEmail } from "@/lib/notifications/service";

function isAuthorizedCron(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;

  const authHeader = request.headers.get("authorization") ?? "";
  const prefix = "Bearer ";
  if (!authHeader.startsWith(prefix)) return false;

  const token = authHeader.slice(prefix.length).trim();
  const expectedBuf = Buffer.from(secret, "utf8");
  const actualBuf = Buffer.from(token, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function getLagosDateKey(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export async function GET(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const runDateKey = getLagosDateKey(now);

  const existingRun = await prisma.reminderRun.findUnique({
    where: { runDateKey },
  });
  if (existingRun?.finishedAt) {
    return NextResponse.json({
      ok: true,
      deduplicated: true,
      runDateKey,
      processedCount: existingRun.processedCount,
      sentCount: existingRun.sentCount,
      skippedCount: existingRun.skippedCount,
      failedCount: existingRun.failedCount,
    });
  }

  const run =
    existingRun ??
    (await prisma.reminderRun.create({
      data: { runDateKey },
    }));

  const overdueInvoices = await prisma.invoice.findMany({
    where: {
      status: { in: ["PENDING", "PARTIALLY_PAID", "OVERDUE"] },
      dueDate: { lt: now },
    },
    include: {
      parent: {
        select: {
          id: true,
          fullName: true,
          isActive: true,
          user: { select: { email: true, emailVerifiedAt: true } },
        },
      },
      user: {
        select: {
          id: true,
          fullName: true,
          isActive: true,
          user: { select: { email: true, emailVerifiedAt: true } },
        },
      },
    },
    take: 250,
  });

  let processedCount = 0;
  let sentCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  for (const inv of overdueInvoices) {
    const balanceMinor = Math.max(0, inv.amountMinor - inv.amountPaidMinor);
    if (balanceMinor <= 0) continue;

    processedCount += 1;

    if (inv.status !== "OVERDUE") {
      await prisma.invoice.update({
        where: { id: inv.id },
        data: { status: "OVERDUE" },
      });
    }

    const recipientProfile = inv.parent ?? inv.user;
    const idempotencyKey = `overdue-reminder:${inv.id}:${runDateKey}`;
    const reference = inv.reference ?? inv.id;
    const title = inv.title ?? inv.description;

    const existingNotif = await prisma.notification.findUnique({
      where: { idempotencyKey },
      select: { id: true },
    });

    if (existingNotif) {
      skippedCount += 1;
      continue;
    }

    const created = await prisma.notification.create({
      data: {
        recipientId: recipientProfile.id,
        category: "PAYMENT",
        title: "Tuition invoice overdue",
        body: `${title} (${reference}) is past due. Please review your balance.`,
        href: "/portal/parent/payments",
        idempotencyKey,
      },
    });

    const canEmail =
      recipientProfile.isActive &&
      Boolean(recipientProfile.user.emailVerifiedAt) &&
      Boolean(recipientProfile.user.email);

    if (!canEmail) {
      await prisma.notification.update({
        where: { id: created.id },
        data: { emailStatus: "SKIPPED" },
      });
      skippedCount += 1;
      continue;
    }

    const delivery = await dispatchNotificationEmail({
      kind: "INVOICE_OVERDUE",
      recipientProfileId: recipientProfile.id,
      recipientEmail: recipientProfile.user.email,
      recipientName: recipientProfile.fullName,
      reference,
      invoiceTitle: title,
      balanceMinor,
      currency: inv.currency,
      dueDateIso: inv.dueDate.toISOString(),
      notificationId: created.id,
    });

    if (delivery === "SENT") sentCount += 1;
    else if (delivery === "FAILED") failedCount += 1;
    else skippedCount += 1;
  }

  await prisma.reminderRun.update({
    where: { id: run.id },
    data: {
      processedCount,
      sentCount,
      skippedCount,
      failedCount,
      finishedAt: new Date(),
    },
  });

  return NextResponse.json({
    ok: true,
    deduplicated: false,
    runDateKey,
    processedCount,
    sentCount,
    skippedCount,
    failedCount,
  });
}
