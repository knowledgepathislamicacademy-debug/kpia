import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  getR2Client,
  R2_BUCKET_NAME,
  sanitizeFileName,
} from "@/lib/storage/r2";
import { getEnabledPaymentMethods } from "@/lib/payments/methods";

const RECEIPT_ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

const MAX_RECEIPT_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const methods = await getEnabledPaymentMethods();
  if (!methods.manualBank) {
    return NextResponse.json(
      { error: "Manual bank transfer is currently disabled." },
      { status: 403 },
    );
  }

  const formData = await request.formData();
  const invoiceId = String(formData.get("invoiceId") ?? "").trim();
  const file = formData.get("receipt");

  if (!invoiceId) {
    return NextResponse.json({ error: "Invoice is required." }, { status: 400 });
  }

  if (!(file instanceof File) || file.size <= 0) {
    return NextResponse.json(
      { error: "A transaction receipt file is required." },
      { status: 400 },
    );
  }

  if (file.size > MAX_RECEIPT_BYTES) {
    return NextResponse.json(
      { error: "Receipt must be 5 MB or smaller." },
      { status: 400 },
    );
  }

  const ext = RECEIPT_ALLOWED_TYPES.get(file.type);
  if (!ext) {
    return NextResponse.json(
      { error: "Allowed receipt formats: JPG, PNG, WebP, or PDF." },
      { status: 400 },
    );
  }

  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    select: {
      id: true,
      userId: true,
      parentId: true,
      studentId: true,
      status: true,
    },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  const canAccess =
    session.profile.role === "ADMIN" ||
    invoice.userId === session.profile.id ||
    invoice.parentId === session.profile.id ||
    invoice.studentId === session.profile.id;

  if (!canAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (invoice.status === "PAID" || invoice.status === "CANCELLED") {
    return NextResponse.json(
      { error: "This invoice is already settled or closed." },
      { status: 400 },
    );
  }

  const safeName = sanitizeFileName(file.name);
  const key = `receipts/${invoice.id}/${session.profile.id}/${randomUUID()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await getR2Client().send(
    new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    }),
  );

  return NextResponse.json({
    storagePath: key,
    mimeType: file.type,
  });
}
