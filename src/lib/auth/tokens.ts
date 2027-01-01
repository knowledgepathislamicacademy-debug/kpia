import "server-only";
import type { AuthTokenPurpose } from "@/generated/prisma/client";
import { createRawAuthToken, hashAuthToken } from "@/lib/auth/token-crypto";

export { hashAuthToken } from "@/lib/auth/token-crypto";

export async function issueAuthToken(userId: string, purpose: AuthTokenPurpose, ttlMinutes: number) {
  const { prisma } = await import("@/lib/prisma");
  const rawToken = createRawAuthToken();
  const now = new Date();
  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId, purpose, expiresAt: { lt: now } } }),
    prisma.authToken.updateMany({ where: { userId, purpose, consumedAt: null }, data: { consumedAt: now } }),
    prisma.authToken.create({ data: { userId, purpose, tokenHash: hashAuthToken(rawToken), expiresAt: new Date(now.getTime() + ttlMinutes * 60_000) } }),
  ]);
  return rawToken;
}
