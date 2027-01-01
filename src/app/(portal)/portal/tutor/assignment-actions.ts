"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  createAssignmentSchema,
  gradeSubmissionSchema,
  submitTextAssignmentSchema,
} from "@/lib/assignments/validation";
import { deleteObjectFromR2, headObjectInR2 } from "@/lib/storage/r2";

export interface AssignmentActionState {
  status: "idle" | "success" | "error";
  message?: string;
  submissionId?: string;
}

function revalidateAssignmentRoutes() {
  revalidatePath("/portal/tutor/assignments");
  revalidatePath("/portal/student/assignments");
  revalidatePath("/portal/student/submissions");
  revalidatePath("/portal/parent/children");
  revalidatePath("/portal/parent");
}

function parseWatDueDate(dueDateRaw: string, dueTimeRaw: string): Date {
  const dateStr = dueDateRaw.trim();
  const timeStr = dueTimeRaw.trim();

  if (!dateStr || !timeStr) {
    throw new Error("Both due date and WAT cutoff time are required.");
  }

  const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dateMatch) {
    throw new Error("Enter a valid due date (YYYY-MM-DD).");
  }

  const timeMatch = timeStr.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!timeMatch) {
    throw new Error("Enter a valid WAT time in HH:mm format.");
  }

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);

  // Africa/Lagos is UTC+1 year-round (no DST)
  const utcMs = Date.UTC(year, month - 1, day, hour - 1, minute, 0, 0);
  const parsed = new Date(utcMs);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid due date/time.");
  }
  return parsed;
}

export async function createAssignmentAction(
  _previous: AssignmentActionState,
  formData: FormData,
): Promise<AssignmentActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Assignments",
  );

  const rawDueDate = String(formData.get("dueDate") ?? "").trim();
  const rawDueTime = String(formData.get("dueTime") ?? "").trim();

  if (!rawDueDate || !rawDueTime) {
    return {
      status: "error",
      message: "Both due date and WAT cutoff time are required.",
    };
  }

  const parsed = createAssignmentSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    title: formData.get("title"),
    instructions: formData.get("instructions"),
    dueDate: rawDueDate,
    dueTime: rawDueTime,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid assignment fields.",
    };
  }

  let dueDate: Date;
  try {
    dueDate = parseWatDueDate(parsed.data.dueDate, parsed.data.dueTime);
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Invalid due date/time.",
    };
  }

  const classGroup = await prisma.classGroup.findUnique({
    where: { id: parsed.data.classGroupId },
    select: { id: true, tutorId: true, isActive: true },
  });

  if (!classGroup || !classGroup.isActive) {
    return { status: "error", message: "Cohort not found or inactive." };
  }

  if (
    actor.profile.role === "TUTOR" &&
    classGroup.tutorId !== actor.profile.id
  ) {
    return {
      status: "error",
      message: "You can only create assignments for your own cohorts.",
    };
  }

  await prisma.assignment.create({
    data: {
      classGroupId: classGroup.id,
      title: parsed.data.title,
      instructions: parsed.data.instructions,
      dueDate,
    },
  });

  revalidateAssignmentRoutes();
  return { status: "success", message: "Assignment published." };
}

export async function submitTextAssignmentAction(
  _previous: AssignmentActionState,
  formData: FormData,
): Promise<AssignmentActionState> {
  const actor = await requireVerifiedPortalAccess(["STUDENT"], "Assignments");

  const parsed = submitTextAssignmentSchema.safeParse({
    assignmentId: formData.get("assignmentId"),
    textContent: formData.get("textContent"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid submission.",
    };
  }

  const assignment = await prisma.assignment.findUnique({
    where: { id: parsed.data.assignmentId },
    select: {
      id: true,
      classGroupId: true,
      classGroup: { select: { isActive: true } },
    },
  });

  if (!assignment || !assignment.classGroup.isActive) {
    return {
      status: "error",
      message: "Assignment not found or cohort is inactive.",
    };
  }

  const activeEnrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: actor.profile.id,
      classGroupId: assignment.classGroupId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (!activeEnrollment) {
    return {
      status: "error",
      message: "Active enrollment in this cohort is required to submit.",
    };
  }

  const created = await prisma.submission.create({
    data: {
      assignmentId: assignment.id,
      studentId: actor.profile.id,
      type: "TEXT",
      textContent: parsed.data.textContent,
    },
    select: { id: true },
  });

  revalidateAssignmentRoutes();
  return {
    status: "success",
    message: "Text submission sent.",
    submissionId: created.id,
  };
}

export async function gradeSubmissionAction(
  _previous: AssignmentActionState,
  formData: FormData,
): Promise<AssignmentActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Assignments",
  );

  const parsed = gradeSubmissionSchema.safeParse({
    submissionId: formData.get("submissionId"),
    feedbackText: formData.get("feedbackText"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid feedback.",
    };
  }

  const submission = await prisma.submission.findUnique({
    where: { id: parsed.data.submissionId },
    select: {
      id: true,
      assignment: { select: { classGroup: { select: { tutorId: true } } } },
    },
  });

  if (!submission) {
    return { status: "error", message: "Submission not found." };
  }

  if (
    actor.profile.role === "TUTOR" &&
    submission.assignment.classGroup.tutorId !== actor.profile.id
  ) {
    return {
      status: "error",
      message: "You can only grade submissions for your assigned cohorts.",
    };
  }

  const feedbackText = parsed.data.feedbackText.trim();

  await prisma.$transaction(async (tx) => {
    const latest = await tx.submissionFeedback.findFirst({
      where: { submissionId: submission.id },
      orderBy: { version: "desc" },
      select: { version: true },
    });

    const nextVersion = (latest?.version ?? 0) + 1;

    await tx.submissionFeedback.create({
      data: {
        submissionId: submission.id,
        authorId: actor.profile.id,
        version: nextVersion,
        feedbackText,
      },
    });

    await tx.submission.update({
      where: { id: submission.id },
      data: {
        feedbackText,
        gradedById: actor.profile.id,
      },
    });
  });

  revalidateAssignmentRoutes();
  return { status: "success", message: "Feedback version saved." };
}

export async function finalizeMediaSubmissionAction(input: {
  assignmentId: string;
  type: "FILE" | "VOICE";
  storagePath: string;
  notes?: string;
}): Promise<AssignmentActionState> {
  const actor = await requireVerifiedPortalAccess(["STUDENT"], "Assignments");

  const assignmentId = input.assignmentId?.trim();
  const storagePath = input.storagePath?.trim();

  if (!assignmentId || !storagePath) {
    return { status: "error", message: "Invalid submission payload." };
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
    return {
      status: "error",
      message: "Assignment not found or cohort is inactive.",
    };
  }

  const activeEnrollment = await prisma.enrollment.findFirst({
    where: {
      studentId: actor.profile.id,
      classGroupId: assignment.classGroupId,
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (!activeEnrollment) {
    return { status: "error", message: "Active enrollment required." };
  }

  const expectedPrefix = `submissions/${assignment.classGroupId}/${assignment.id}/${actor.profile.id}/`;
  if (!storagePath.startsWith(expectedPrefix) || storagePath.includes("..")) {
    return { status: "error", message: "Invalid storage key." };
  }

  const existing = await prisma.submission.findFirst({
    where: { storagePath },
    select: {
      id: true,
      studentId: true,
      assignmentId: true,
      status: true,
    },
  });

  if (
    existing &&
    (existing.studentId !== actor.profile.id ||
      existing.assignmentId !== assignment.id)
  ) {
    return { status: "error", message: "Invalid storage key." };
  }

  if (existing && existing.status === "SUBMITTED") {
    return {
      status: "error",
      message: "This upload has already been finalized.",
    };
  }

  const objectMeta = await headObjectInR2(storagePath);
  if (!objectMeta.exists || (objectMeta.contentLength ?? 0) <= 0) {
    return {
      status: "error",
      message: "Uploaded file was not found in storage. Please retry upload.",
    };
  }

  const record = existing
    ? await prisma.submission.update({
        where: { id: existing.id },
        data: {
          type: input.type,
          status: "SUBMITTED",
          textContent: input.notes?.trim() || null,
          submittedAt: new Date(),
        },
        select: { id: true },
      })
    : await prisma.submission.create({
        data: {
          assignmentId: assignment.id,
          studentId: actor.profile.id,
          type: input.type,
          status: "SUBMITTED",
          storagePath,
          textContent: input.notes?.trim() || null,
        },
        select: { id: true },
      });

  revalidateAssignmentRoutes();
  return {
    status: "success",
    message: `${input.type} submission uploaded.`,
    submissionId: record.id,
  };
}

export async function deleteSubmissionAction(
  submissionId: string,
): Promise<AssignmentActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["STUDENT", "TUTOR", "ADMIN"],
    "Assignments",
  );

  if (typeof submissionId !== "string" || !submissionId.trim()) {
    return { status: "error", message: "Invalid submission reference." };
  }

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId.trim() },
    select: {
      id: true,
      studentId: true,
      storagePath: true,
      feedbackText: true,
      feedbackAudioPath: true,
      feedbackHistory: { select: { id: true }, take: 1 },
      assignment: {
        select: { classGroup: { select: { tutorId: true } } },
      },
    },
  });

  if (!submission) {
    return { status: "error", message: "Submission not found." };
  }

  const isOwnerStudent =
    actor.profile.role === "STUDENT" &&
    submission.studentId === actor.profile.id;
  const isAssignedTutor =
    actor.profile.role === "TUTOR" &&
    submission.assignment.classGroup.tutorId === actor.profile.id;
  const isAdmin = actor.profile.role === "ADMIN";

  if (!isOwnerStudent && !isAssignedTutor && !isAdmin) {
    return {
      status: "error",
      message: "You are not allowed to delete this submission.",
    };
  }

  const isReviewed = Boolean(
    submission.feedbackText?.trim() ||
    submission.feedbackAudioPath ||
    submission.feedbackHistory.length > 0,
  );

  if (isOwnerStudent && isReviewed) {
    return {
      status: "error",
      message: "Reviewed submissions cannot be deleted.",
    };
  }

  await prisma.submission.delete({ where: { id: submission.id } });

  if (submission.storagePath) {
    try {
      await deleteObjectFromR2(submission.storagePath);
    } catch (err) {
      console.error("[deleteSubmissionAction] R2 cleanup failed:", err);
    }
  }

  revalidateAssignmentRoutes();
  return { status: "success", message: "Submission deleted." };
}
