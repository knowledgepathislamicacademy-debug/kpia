"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  createClassGroupSchema,
  deleteClassGroupSchema,
  reassignClassTutorSchema,
  toggleClassGroupStatusSchema,
  updateClassGroupSchema,
} from "@/validations/classes";

export interface ClassActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

const TRANSACTION_OPTIONS = {
  maxWait: 10_000,
  timeout: 15_000,
} as const;

function revalidateClassViews() {
  revalidatePath("/portal/admin");
  revalidatePath("/portal/admin/classes");
  revalidatePath("/portal/admin/students");
  revalidatePath("/portal/admin/audit-logs");
  revalidatePath("/portal/tutor");
  revalidatePath("/portal/parent");
  revalidatePath("/portal/parent/children");
  revalidatePath("/portal/parent/programmes");
  revalidatePath("/portal/student");
  revalidatePath("/portal/admin/submissions");
}

export async function createClassGroupAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = createClassGroupSchema.safeParse({
    title: formData.get("title"),
    programmeId: formData.get("programmeId"),
    tutorId: formData.get("tutorId"),
    scheduleNote: formData.get("scheduleNote") ?? "",
    isActive: formData.get("isActive") ?? "true",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid class details.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const programme = await tx.programme.findUnique({
        where: { id: parsed.data.programmeId },
        select: { id: true, title: true, isActive: true },
      });
      if (!programme || !programme.isActive) {
        return "invalid-programme" as const;
      }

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

      const scheduleNote = parsed.data.scheduleNote || null;

      const created = await tx.classGroup.create({
        data: {
          title: parsed.data.title,
          programmeId: programme.id,
          tutorId: tutor.id,
          scheduleNote,
          isActive: parsed.data.isActive,
        },
        select: { id: true, title: true },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: tutor.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "CLASS_GROUP_CREATED",
            classGroupId: created.id,
            title: created.title,
            programmeId: programme.id,
            programmeTitle: programme.title,
            tutorId: tutor.id,
            tutorName: tutor.fullName,
            isActive: parsed.data.isActive,
          } as Prisma.InputJsonObject,
        },
      });

      return { status: "created" as const, title: created.title };
    }, TRANSACTION_OPTIONS);

    if (result === "invalid-programme") {
      return {
        status: "error",
        message: "Selected programme is not active or could not be found.",
      };
    }
    if (result === "invalid-tutor") {
      return {
        status: "error",
        message:
          "Only active, email-verified, and approved tutors can be assigned to a class.",
      };
    }

    revalidateClassViews();
    return {
      status: "success",
      message: `Class "${result.title}" created successfully.`,
    };
  } catch (err) {
    console.error("[createClassGroupAction] failed:", err);
    return {
      status: "error",
      message: "Could not create class right now. Please try again.",
    };
  }
}

export async function updateClassGroupAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = updateClassGroupSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    title: formData.get("title"),
    programmeId: formData.get("programmeId"),
    tutorId: formData.get("tutorId"),
    scheduleNote: formData.get("scheduleNote") ?? "",
    handoverReason: formData.get("handoverReason") ?? "",
    resetPlacements: formData.get("resetPlacements") ?? "false",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid cohort update.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.classGroup.findUnique({
        where: { id: parsed.data.classGroupId },
        select: {
          id: true,
          title: true,
          programmeId: true,
          tutorId: true,
          scheduleNote: true,
          tutor: { select: { fullName: true } },
        },
      });
      if (!existing) return { status: "missing" as const };

      const programme = await tx.programme.findUnique({
        where: { id: parsed.data.programmeId },
        select: { id: true, title: true, isActive: true },
      });
      if (!programme || !programme.isActive) {
        return { status: "invalid-programme" as const };
      }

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
        return { status: "invalid-tutor" as const };
      }

      const programmeChanged = existing.programmeId !== programme.id;
      const tutorChanged = existing.tutorId !== tutor.id;
      const shouldResetPlacements =
        parsed.data.resetPlacements || programmeChanged;

      await tx.classGroup.update({
        where: { id: existing.id },
        data: {
          title: parsed.data.title,
          programmeId: programme.id,
          tutorId: tutor.id,
          scheduleNote: parsed.data.scheduleNote || null,
        },
      });

      let resetCount = 0;
      if (shouldResetPlacements) {
        const resetResult = await tx.enrollment.updateMany({
          where: { classGroupId: existing.id },
          data: {
            classGroupId: null,
            status: "PENDING_PLACEMENT",
          },
        });
        resetCount = resetResult.count;
      }

      if (tutorChanged) {
        await tx.tutorHandover.create({
          data: {
            classGroupId: existing.id,
            tutorId: existing.tutorId,
            milestone: "Cohort edit & tutor reassignment",
            summary: `Reassigned from ${existing.tutor.fullName} to ${tutor.fullName}.`,
            nextSteps:
              parsed.data.handoverReason || "Updated during cohort edit.",
          },
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: tutor.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "CLASS_GROUP_EDITED",
            classGroupId: existing.id,
            before: {
              title: existing.title,
              programmeId: existing.programmeId,
              tutorId: existing.tutorId,
              scheduleNote: existing.scheduleNote,
            },
            after: {
              title: parsed.data.title,
              programmeId: programme.id,
              tutorId: tutor.id,
              scheduleNote: parsed.data.scheduleNote || null,
            },
            placementsReset: shouldResetPlacements,
            resetCount,
            programmeChanged,
            tutorChanged,
          } as Prisma.InputJsonObject,
        },
      });

      return {
        status: "updated" as const,
        title: parsed.data.title,
        resetCount,
        shouldResetPlacements,
      };
    }, TRANSACTION_OPTIONS);

    if (result.status === "missing") {
      return { status: "error", message: "Cohort was not found." };
    }
    if (result.status === "invalid-programme") {
      return {
        status: "error",
        message: "Selected programme is inactive or missing.",
      };
    }
    if (result.status === "invalid-tutor") {
      return {
        status: "error",
        message: "Selected tutor is not approved or active.",
      };
    }

    revalidateClassViews();
    return {
      status: "success",
      message: result.shouldResetPlacements
        ? `Updated "${result.title}" and reset ${result.resetCount} placement(s) back to pending queue.`
        : `Updated "${result.title}".`,
    };
  } catch (err) {
    console.error("[updateClassGroupAction] failed:", err);
    return {
      status: "error",
      message: "Could not update cohort right now. Please retry.",
    };
  }
}

export async function deleteClassGroupAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = deleteClassGroupSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Invalid class reference." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.classGroup.findUnique({
        where: { id: parsed.data.classGroupId },
        select: {
          id: true,
          title: true,
          tutorId: true,
          _count: {
            select: {
              assignments: true,
              attendance: true,
              handovers: true,
            },
          },
        },
      });
      if (!existing) return { status: "missing" as const };

      const hasHistory =
        existing._count.assignments +
          existing._count.attendance +
          existing._count.handovers >
        0;
      if (hasHistory) {
        return { status: "has-history" as const };
      }

      const unlinked = await tx.enrollment.updateMany({
        where: { classGroupId: existing.id },
        data: {
          classGroupId: null,
          status: "PENDING_PLACEMENT",
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: existing.tutorId,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "CLASS_GROUP_DELETED",
            classGroupId: existing.id,
            title: existing.title,
            unlinkedEnrollmentsCount: unlinked.count,
          } as Prisma.InputJsonObject,
        },
      });

      await tx.classGroup.delete({ where: { id: existing.id } });

      return { status: "deleted" as const, title: existing.title };
    }, TRANSACTION_OPTIONS);

    if (result.status === "missing") {
      return { status: "error", message: "Cohort was already removed." };
    }
    if (result.status === "has-history") {
      return {
        status: "error",
        message:
          "This cohort has assignments, attendance, or handovers. Archive it instead.",
      };
    }

    revalidateClassViews();
    return {
      status: "success",
      message: `Deleted "${result.title}" and returned any learners to pending placement.`,
    };
  } catch (err) {
    console.error("[deleteClassGroupAction] failed:", err);
    return {
      status: "error",
      message:
        "Could not delete cohort right now. Archive it if records exist.",
    };
  }
}

export async function toggleClassGroupStatusAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = toggleClassGroupStatusSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Invalid class reference." };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.classGroup.findUnique({
        where: { id: parsed.data.classGroupId },
        select: { id: true, title: true, isActive: true, tutorId: true },
      });

      if (!existing) return null;

      await tx.classGroup.update({
        where: { id: existing.id },
        data: { isActive: parsed.data.isActive },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: existing.tutorId,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "CLASS_GROUP_UPDATED",
            classGroupId: existing.id,
            title: existing.title,
            previousIsActive: existing.isActive,
            isActive: parsed.data.isActive,
          } as Prisma.InputJsonObject,
        },
      });

      return existing;
    }, TRANSACTION_OPTIONS);

    if (!updated) {
      return { status: "error", message: "Class was not found." };
    }

    revalidateClassViews();
    return {
      status: "success",
      message: `${updated.title} is now ${parsed.data.isActive ? "active" : "archived"}.`,
    };
  } catch (err) {
    console.error("[toggleClassGroupStatusAction] failed:", err);
    return {
      status: "error",
      message: "Could not update class status right now. Please retry.",
    };
  }
}

export async function reassignClassTutorAction(
  _previous: ClassActionState,
  formData: FormData,
): Promise<ClassActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Classes");

  const parsed = reassignClassTutorSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    tutorId: formData.get("tutorId"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Invalid reassignment details.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const classGroup = await tx.classGroup.findUnique({
        where: { id: parsed.data.classGroupId },
        select: {
          id: true,
          title: true,
          tutorId: true,
          tutor: { select: { fullName: true } },
        },
      });
      if (!classGroup) return "missing-class" as const;

      const nextTutor = await tx.profile.findUnique({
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
        !nextTutor ||
        nextTutor.role !== "TUTOR" ||
        nextTutor.approvalStatus !== "APPROVED" ||
        !nextTutor.isActive ||
        !nextTutor.user.emailVerifiedAt
      ) {
        return "invalid-tutor" as const;
      }

      if (classGroup.tutorId === nextTutor.id) {
        return "same-tutor" as const;
      }

      const previousTutorId = classGroup.tutorId;
      const previousTutorName = classGroup.tutor.fullName;

      await tx.classGroup.update({
        where: { id: classGroup.id },
        data: { tutorId: nextTutor.id },
      });

      await tx.tutorHandover.create({
        data: {
          classGroupId: classGroup.id,
          tutorId: previousTutorId,
          milestone: "Tutor reassignment",
          summary: `Reassigned from ${previousTutorName} to ${nextTutor.fullName}.`,
          nextSteps: parsed.data.reason,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: nextTutor.id,
          action: "PROFILE_ADMINISTRATION_UPDATED",
          changes: {
            event: "CLASS_TUTOR_REASSIGNED",
            classGroupId: classGroup.id,
            classTitle: classGroup.title,
            previousTutorId,
            previousTutorName,
            newTutorId: nextTutor.id,
            newTutorName: nextTutor.fullName,
            reason: parsed.data.reason,
            effectiveAt: new Date().toISOString(),
          } as Prisma.InputJsonObject,
        },
      });

      return {
        status: "reassigned" as const,
        classTitle: classGroup.title,
        nextTutorName: nextTutor.fullName,
      };
    }, TRANSACTION_OPTIONS);

    if (result === "missing-class") {
      return { status: "error", message: "Class was not found." };
    }
    if (result === "invalid-tutor") {
      return {
        status: "error",
        message:
          "Only active, email-verified, and approved tutors can be assigned.",
      };
    }
    if (result === "same-tutor") {
      return {
        status: "error",
        message: "That tutor is already assigned to this class.",
      };
    }

    revalidateClassViews();
    return {
      status: "success",
      message: `${result.classTitle} reassigned to ${result.nextTutorName} with handover history saved.`,
    };
  } catch (err) {
    console.error("[reassignClassTutorAction] failed:", err);
    return {
      status: "error",
      message: "Could not reassign tutor right now. Please retry.",
    };
  }
}
