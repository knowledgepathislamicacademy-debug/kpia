import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth/session";
import {
  buildSubmissionObjectKey,
  createPresignedUploadUrl,
  FILE_ALLOWED_TYPES,
  MAX_FILE_BYTES,
  MAX_VOICE_BYTES,
  VOICE_ALLOWED_TYPES,
} from "@/lib/storage/r2";

const requestSchema = z.object({
  assignmentId: z.string().trim().min(1),
  type: z.enum(["FILE", "VOICE"]),
  fileName: z.string().trim().min(1).max(160),
  mimeType: z.string().trim().min(1),
  sizeBytes: z.number().int().positive(),
});

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session || session.profile.approvalStatus !== "APPROVED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.profile.role !== "STUDENT") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid upload request." },
      { status: 400 },
    );
  }

  const { assignmentId, type, fileName, mimeType, sizeBytes } = parsed.data;

  if (type === "FILE") {
    if (!FILE_ALLOWED_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Unsupported file type. Use PDF, PNG, JPEG, WebP, or DOCX." },
        { status: 400 },
      );
    }
    if (sizeBytes > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 15 MB limit." },
        { status: 400 },
      );
    }
  } else {
    if (!VOICE_ALLOWED_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Unsupported audio type. Use WebM, M4A, OGG, or MP3." },
        { status: 400 },
      );
    }
    if (sizeBytes > MAX_VOICE_BYTES) {
      return NextResponse.json(
        { error: "Audio exceeds the 25 MB limit." },
        { status: 400 },
      );
    }
  }

  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    select: {
      id: true,
      classGroupId: true,
      classGroup: { select: { isActive: true } },
    },
  });

  if (!assignment || !assignment.classGroup.isActive) {
    return NextResponse.json(
      { error: "Assignment not found or cohort is inactive." },
      { status: 404 },
    );
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: session.profile.id,
      classGroupId: assignment.classGroupId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (!enrollment) {
    return NextResponse.json(
      { error: "Active enrollment required." },
      { status: 403 },
    );
  }

  const storagePath = buildSubmissionObjectKey({
    classGroupId: assignment.classGroupId,
    assignmentId: assignment.id,
    studentId: session.profile.id,
    fileName,
  });

  const draft = await prisma.submission.create({
    data: {
      assignmentId: assignment.id,
      studentId: session.profile.id,
      type,
      status: "PENDING_UPLOAD",
      storagePath,
    },
    select: { id: true },
  });

  try {
    const uploadUrl = await createPresignedUploadUrl({
      key: storagePath,
      contentType: mimeType,
      expiresInSeconds: 180,
    });

    return NextResponse.json({
      uploadUrl,
      storagePath,
      submissionId: draft.id,
    });
  } catch (err) {
    await prisma.submission
      .delete({ where: { id: draft.id } })
      .catch(() => undefined);
    console.error("[upload-url] failed:", err);
    return NextResponse.json(
      { error: "Could not prepare upload URL." },
      { status: 500 },
    );
  }
}
