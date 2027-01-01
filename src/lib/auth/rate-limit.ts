import "server-only";
import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";

export async function checkRateLimit(key: string, limit: number, windowSeconds: number) {
  if (!isApprovedAuthDatabaseConfigured()) return false;
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is required.");
  const hashedKey = createHmac("sha256", secret).update(key).digest("hex");
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowSeconds * 1000);
  if (Math.random() < 0.01) {
    await prisma.authRateLimitBucket.deleteMany({ where: { windowStartedAt: { lt: new Date(now.getTime() - 48 * 60 * 60 * 1000) } } });
  }
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "AuthRateLimitBucket" ("key", "windowStartedAt", "count", "updatedAt")
    VALUES (${hashedKey}, ${now}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "AuthRateLimitBucket"."windowStartedAt" <= ${cutoff} THEN 1 ELSE "AuthRateLimitBucket"."count" + 1 END,
      "windowStartedAt" = CASE WHEN "AuthRateLimitBucket"."windowStartedAt" <= ${cutoff} THEN ${now} ELSE "AuthRateLimitBucket"."windowStartedAt" END,
      "updatedAt" = ${now}
    RETURNING "count"
  `;
  return (rows[0]?.count ?? limit + 1) <= limit;
}
