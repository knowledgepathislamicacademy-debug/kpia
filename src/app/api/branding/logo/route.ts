import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { prisma } from "@/lib/prisma";
import {
  getR2Client,
  isLogoKeySafe,
  isR2Configured,
  R2_BUCKET_NAME,
} from "@/lib/storage/r2";

async function getLatestLogoAuditSafe() {
  try {
    return await prisma.adminAuditLog.findFirst({
      where: {
        action: "PROGRAMME_UPDATED",
        changes: { path: ["event"], equals: "ACADEMY_LOGO_UPDATED" },
      },
      orderBy: { createdAt: "desc" },
      select: { changes: true, createdAt: true },
    });
  } catch (err) {
    console.error("[GET /api/branding/logo] DB lookup failed:", err);
    return null;
  }
}

export async function GET(request: NextRequest) {
  if (!isR2Configured()) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const latest = await getLatestLogoAuditSafe();
  const changes =
    latest?.changes && typeof latest.changes === "object"
      ? (latest.changes as Record<string, unknown>)
      : null;

  if (changes?.mode === "NAME_ONLY") {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const storageKey =
    typeof changes?.storageKey === "string" ? changes.storageKey : null;

  if (!storageKey || !isLogoKeySafe(storageKey)) {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  try {
    const res = await getR2Client().send(
      new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: storageKey }),
    );
    if (!res.Body) {
      return new NextResponse(null, {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const bytes = await res.Body.transformToByteArray();
    const contentType =
      res.ContentType ||
      (typeof changes?.mimeType === "string" ? changes.mimeType : "image/png");

    const etag = `"${createHash("sha256").update(storageKey).digest("hex").slice(0, 16)}"`;
    const hasVersionParam = Boolean(request.nextUrl.searchParams.get("v"));

    if (request.headers.get("if-none-match") === etag) {
      return new NextResponse(null, { status: 304, headers: { ETag: etag } });
    }

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        ETag: etag,
        "Cache-Control": hasVersionParam
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
