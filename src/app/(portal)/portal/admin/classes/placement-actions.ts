"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  overridePlaceEnrollmentSchema,
  unplaceEnrollmentSchema,
} from "@/validations/classes";
import type { ClassActionState } from "./actions";

const TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 15_000,
} as const;

const assignTutorSchema = z.object({
  classGroupId: z.string().trim().min(1),
  studentId: z.string().trim().min(1),
  tutorId: z.string().trim().min(1, "Select a tutor."),
  subjectLabel: z.string().trim().max(80).optional().or(z.literal("")),
});

const removeTutorSchema = z.object({
  assignmentId: z.string().trim().min(1),
});

function revalidatePlacementViews() {
  revalidatePath("/portal/admin");
  revalidatePath("/portal/admin/classes");
  revalidatePath("/portal/admin/students");
  revalidatePath("/portal/admin/audit-logs");
  revalidatePath("/portal/tutor");
  revalidatePath("/portal/parent");
  revalidatePath("/portal/parent/children");
  revalidatePath("/portal/parent/programmes");
  revalidatePath("/portal/student");
}

export async function overridePlaceEnrollmentAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = overridePlaceEnrollmentSchema.safeParse({
    enrollmentId: formData.get("enrollmentId"),
    classGroupId: formData.get("classGroupId"),
    overrideReason: formData.get("overrideReason"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid placement details.",
    };
  }

  try {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: parsed.data.enrollmentId },
      select: {
        id: true,
        studentId: true,
        programmeId: true,
        status: true,
        classGroupId: true,
        student: { select: { fullName: true, user: { select: { email: true } } } },
        programme: { select: { title: true } },
      },
    });
    if (!enrollment) {
      return { status: "error", message: "Enrollment record was not found." };
    }

    const targetClass = await prisma.classGroup.findUnique({
      where: { id: parsed.data.classGroupId },
      select: {
        id: true,
        title: true,
        programmeId: true,
        tutorId: true,
        isActive: true,
        tutor: { select: { fullName: true } },
      },
    });
    if (!targetClass || !targetClass.isActive) {
      return {
        status: "error",
        message: "Target cohort is archived or could not be found.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.enrollment.update({
        where: { id: enrollment.id },
        data: {
          classGroupId: targetClass.id,
          status: "ACTIVE",
        },
      });

      // Seed default tutor link if none exists yet for this student in the cohort
      await tx.studentTutorAssignment.upsert({
        where: {
          classGroupId_studentId_tutorId: {
            classGroupId: targetClass.id,
            studentId: enrollment.studentId,
            tutorId: targetClass.tutorId,
          },
        },
        update: { isActive: true, enrollmentId: enrollment.id },
        create: {
          classGroupId: targetClass.id,
          enrollmentId: enrollment.id,
          studentId: enrollment.studentId,
          tutorId: targetClass.tutorId,
          assignedById: actor.profile.id,
          isActive: true,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: enrollment.studentId,
          action: "PROFILE_ADMINISTRATION_UPDATED",
          changes: {
            event: "ENROLLMENT_PLACED_MANUAL",
            enrollmentId: enrollment.id,
            studentName: enrollment.student.fullName,
            studentEmail: enrollment.student.user.email,
            previousClassGroupId: enrollment.classGroupId,
            newClassGroupId: targetClass.id,
            newClassTitle: targetClass.title,
            tutorName: targetClass.tutor.fullName,
            programmeMismatch: enrollment.programmeId !== targetClass.programmeId,
            reason: parsed.data.overrideReason,
          } as Prisma.InputJsonObject,
        },
      });
    }, TRANSACTION_OPTIONS);

    revalidatePlacementViews();
    return {
      status: "success",
      message: `${enrollment.student.fullName} placed in ${targetClass.title}.`,
    };
  } catch (err) {
    console.error("[overridePlaceEnrollmentAction] failed:", err);
    return {
      status: "error",
      message: "Could not place student right now. Please retry.",
    };
  }
}

export async function unplaceEnrollmentAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = unplaceEnrollmentSchema.safeParse({
    enrollmentId: formData.get("enrollmentId"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Invalid enrollment reference." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const enrollment = await tx.enrollment.findUnique({
        where: { id: parsed.data.enrollmentId },
        select: {
          id: true,
          studentId: true,
          classGroupId: true,
          student: { select: { fullName: true, user: { select: { email: true } } } },
          classGroup: { select: { title: true } },
        },
      });
      if (!enrollment) return { status: "missing" as const };

      await tx.enrollment.update({
        where: { id: enrollment.id },
        data: {
          classGroupId: null,
          status: "PENDING_PLACEMENT",
        },
      });

      if (enrollment.classGroupId) {
        await tx.studentTutorAssignment.updateMany({
          where: {
            classGroupId: enrollment.classGroupId,
            studentId: enrollment.studentId,
            isActive: true,
          },
          data: { isActive: false },
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: enrollment.studentId,
          action: "PROFILE_ADMINISTRATION_UPDATED",
          changes: {
            event: "ENROLLMENT_UNPLACED",
            enrollmentId: enrollment.id,
            studentName: enrollment.student.fullName,
            studentEmail: enrollment.student.user.email,
            previousClassGroupId: enrollment.classGroupId,
            previousClassTitle: enrollment.classGroup?.title ?? null,
          } as Prisma.InputJsonObject,
        },
      });

      return {
        status: "unplaced" as const,
        studentName: enrollment.student.fullName,
      };
    }, TRANSACTION_OPTIONS);

    if (result.status === "missing") {
      return { status: "error", message: "Enrollment was not found." };
    }

    revalidatePlacementViews();
    return {
      status: "success",
      message: `${result.studentName} returned to pending placement queue.`,
    };
  } catch (err) {
    console.error("[unplaceEnrollmentAction] failed:", err);
    return {
      status: "error",
      message: "Could not remove student from cohort right now.",
    };
  }
}

export async function assignStudentTutorAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = assignTutorSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    studentId: formData.get("studentId"),
    tutorId: formData.get("tutorId"),
    subjectLabel: formData.get("subjectLabel") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid tutor assignment.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const enrollment = await tx.enrollment.findFirst({
        where: {
          classGroupId: parsed.data.classGroupId,
          studentId: parsed.data.studentId,
        },
        select: { id: true },
      });
      if (!enrollment) return "not-enrolled" as const;

      const tutor = await tx.profile.findUnique({
        where: { id: parsed.data.tutorId },
        select: {
          id: true,
          fullName: true,
          role: true,
          approvalStatus: true,
          isActive: true,
          user: { select: { emailVerifiedAt: true } },
        },
      });

      if (
        !tutor ||
        tutor.role !== "TUTOR" ||
        tutor.approvalStatus !== "APPROVED" ||
        !tutor.isActive ||
        !tutor.user.emailVerifiedAt
      ) {
        return "invalid-tutor" as const;
      }

      const subjectLabel = parsed.data.subjectLabel || null;

      const assignment = await tx.studentTutorAssignment.upsert({
        where: {
          classGroupId_studentId_tutorId: {
            classGroupId: parsed.data.classGroupId,
            studentId: parsed.data.studentId,
            tutorId: tutor.id,
          },
        },
        update: {
          isActive: true,
          subjectLabel,
          enrollmentId: enrollment.id,
          assignedById: actor.profile.id,
        },
        create: {
          classGroupId: parsed.data.classGroupId,
          enrollmentId: enrollment.id,
          studentId: parsed.data.studentId,
          tutorId: tutor.id,
          assignedById: actor.profile.id,
          subjectLabel,
          isActive: true,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: parsed.data.studentId,
          action: "PROFILE_ADMINISTRATION_UPDATED",
          changes: {
            event: "STUDENT_TUTOR_ASSIGNED",
            assignmentId: assignment.id,
            classGroupId: parsed.data.classGroupId,
            studentId: parsed.data.studentId,
            tutorId: tutor.id,
            tutorName: tutor.fullName,
            subjectLabel,
          } as Prisma.InputJsonObject,
        },
      });

      return { status: "ok" as const, tutorName: tutor.fullName };
    }, TRANSACTION_OPTIONS);

    if (result === "not-enrolled") {
      return {
        status: "error",
        message: "Place the student in this cohort before assigning tutors.",
      };
    }
    if (result === "invalid-tutor") {
      return {
        status: "error",
        message: "Only active, verified, approved tutors can be assigned.",
      };
    }

    revalidatePlacementViews();
    return {
      status: "success",
      message: `Assigned ${result.tutorName}.`,
    };
  } catch (err) {
    console.error("[assignStudentTutorAction] failed:", err);
    return { status: "error", message: "Could not assign tutor." };
  }
}

export async function removeStudentTutorAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = removeTutorSchema.safeParse({
    assignmentId: formData.get("assignmentId"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Invalid assignment reference." };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.studentTutorAssignment.findUnique({
        where: { id: parsed.data.assignmentId },
        select: {
          id: true,
          classGroupId: true,
          studentId: true,
          tutorId: true,
          isActive: true,
        },
      });
      if (!existing) return null;

      await tx.studentTutorAssignment.update({
        where: { id: existing.id },
        data: { isActive: false },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: existing.studentId,
          action: "PROFILE_ADMINISTRATION_UPDATED",
          changes: {
            event: "STUDENT_TUTOR_REMOVED",
            assignmentId: existing.id,
            classGroupId: existing.classGroupId,
            studentId: existing.studentId,
            tutorId: existing.tutorId,
          } as Prisma.InputJsonObject,
        },
      });

      return existing;
    }, TRANSACTION_OPTIONS);

    if (!updated) {
      return { status: "error", message: "Assignment was not found." };
    }

    revalidatePlacementViews();
    return { status: "success", message: "Tutor removed from student." };
  } catch (err) {
    console.error("[removeStudentTutorAction] failed:", err);
    return { status: "error", message: "Could not remove tutor." };
  }
}
