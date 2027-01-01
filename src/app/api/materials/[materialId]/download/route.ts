import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import {
  createPresignedDownloadUrl,
  isMaterialKeySafe,
  isR2Configured,
} from "@/lib/storage/r2";

export async function GET(
  _request: Request,
  context: { params: Promise<{ materialId: string }> },
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { materialId } = await context.params;
  const trimmedId = materialId?.trim();
  if (!trimmedId) {
    return NextResponse.json({ error: "Invalid reference" }, { status: 400 });
  }

  const material = await prisma.learningMaterial.findUnique({
    where: { id: trimmedId },
    select: {
      id: true,
      title: true,
      mimeType: true,
      storageKey: true,
      classGroupId: true,
      classGroup: {
        select: {
          tutorId: true,
          enrollments: {
            where: { status: "ACTIVE" },
            select: { studentId: true },
          },
          tutorAssignments: {
            where: { isActive: true },
            select: { studentId: true, tutorId: true },
          },
        },
      },
    },
  });

  if (!material || !isMaterialKeySafe(material.storageKey)) {
    return NextResponse.json({ error: "Material not found" }, { status: 404 });
  }

  const role = session.profile.role;
  const profileId = session.profile.id;

  const activeStudentIds = new Set(
    material.classGroup.enrollments.map((e) => e.studentId),
  );

  let isAllowed = role === "ADMIN";

  if (!isAllowed && role === "TUTOR") {
    const isLeadTutor = material.classGroup.tutorId === profileId;
    const isAssignedCoTutor = material.classGroup.tutorAssignments.some(
      (a) => a.tutorId === profileId,
    );
    isAllowed = isLeadTutor || isAssignedCoTutor;
  }

  if (!isAllowed && role === "STUDENT") {
    isAllowed = activeStudentIds.has(profileId);
  }

  if (!isAllowed && role === "PARENT" && activeStudentIds.size > 0) {
    const linked = await prisma.parentStudent.findFirst({
      where: {
        parentId: profileId,
        studentId: { in: Array.from(activeStudentIds) },
      },
      select: { id: true },
    });
    isAllowed = Boolean(linked);
  }

  if (!isAllowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isR2Configured()) {
    return NextResponse.json(
      { error: "Storage is not configured." },
      { status: 503 },
    );
  }

  const signedUrl = await createPresignedDownloadUrl({
    key: material.storageKey,
    expiresInSeconds: 120,
  });

  const response = NextResponse.redirect(signedUrl, { status: 302 });
  response.headers.set("Cache-Control", "no-store, private");
  response.headers.set("X-Content-Type-Options", "nosniff");
  return response;
}
