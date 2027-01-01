import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession } from "@/lib/auth/session";
import { createPresignedDownloadUrl } from "@/lib/storage/r2";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getCurrentSession();
  if (!session || session.profile.approvalStatus !== "APPROVED") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const submission = await prisma.submission.findUnique({
    where: { id },
    select: {
      id: true,
      studentId: true,
      storagePath: true,
      assignment: {
        select: { classGroup: { select: { tutorId: true } } },
      },
    },
  });

  if (!submission || !submission.storagePath) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const role = session.profile.role;
  const profileId = session.profile.id;
  let allowed = false;

  if (role === "ADMIN") {
    allowed = true;
  } else if (role === "STUDENT") {
    allowed = submission.studentId === profileId;
  } else if (role === "TUTOR") {
    allowed = submission.assignment.classGroup.tutorId === profileId;
  } else if (role === "PARENT") {
    const link = await prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId: profileId,
          studentId: submission.studentId,
        },
      },
      select: { id: true },
    });
    allowed = Boolean(link);
  }

  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const signedUrl = await createPresignedDownloadUrl({
      key: submission.storagePath,
      expiresInSeconds: 120,
    });
    return NextResponse.redirect(signedUrl, 302);
  } catch (err) {
    console.error("[download] failed:", err);
    return NextResponse.json(
      { error: "Could not generate download link." },
      { status: 500 },
    );
  }
}
