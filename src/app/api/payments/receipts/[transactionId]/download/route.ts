import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { createPresignedDownloadUrl, isR2Configured } from "@/lib/storage/r2";

export async function GET(
  _request: Request,
  context: { params: Promise<{ transactionId: string }> },
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { transactionId } = await context.params;
  const trimmedId = transactionId?.trim();
  if (!trimmedId) {
    return NextResponse.json({ error: "Invalid reference" }, { status: 400 });
  }

  const txRecord = await prisma.paymentTransaction.findUnique({
    where: { id: trimmedId },
    select: {
      id: true,
      actorProfileId: true,
      receiptStoragePath: true,
      invoice: {
        select: {
          userId: true,
          parentId: true,
          studentId: true,
        },
      },
    },
  });

  const key = txRecord?.receiptStoragePath?.trim();
  if (!txRecord || !key || !key.startsWith("receipts/") || key.includes("..")) {
    return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
  }

  const isAdmin = session.profile.role === "ADMIN";
  let isOwner =
    txRecord.actorProfileId === session.profile.id ||
    txRecord.invoice.userId === session.profile.id ||
    txRecord.invoice.parentId === session.profile.id ||
    txRecord.invoice.studentId === session.profile.id;

  if (!isAdmin && !isOwner && session.profile.role === "PARENT" && txRecord.invoice.studentId) {
    const linked = await prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId: session.profile.id,
          studentId: txRecord.invoice.studentId,
        },
      },
      select: { id: true },
    });
    isOwner = Boolean(linked);
  }

  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Storage is not configured." },
      { status: 503 },
    );
  }

  try {
    const signedUrl = await createPresignedDownloadUrl({
      key,
      expiresInSeconds: 120,
    });

    const response = NextResponse.redirect(signedUrl, { status: 302 });
    response.headers.set("Cache-Control", "no-store, private");
    return response;
  } catch (err) {
    console.error("[receipts/download] failed:", err);
    return NextResponse.json(
      { error: "Unable to generate receipt download link." },
      { status: 500 },
    );
  }
}
