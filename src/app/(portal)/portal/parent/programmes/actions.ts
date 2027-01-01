"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export interface ParentProgrammeActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

const registerLinkedChildSchema = z.object({
  studentId: z.string().trim().min(1, "Select a linked child."),
  programmeIds: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one programme or cohort."),
  learningLevel: z.string().trim().max(160).optional().default(""),
  notes: z.string().trim().max(800).optional().default(""),
});

export async function registerLinkedChildAction(
  _previous: ParentProgrammeActionState,
  formData: FormData,
): Promise<ParentProgrammeActionState> {
  const actor = await requireVerifiedPortalAccess(["PARENT"], "Programmes");

  const rawProgrammeIds = formData
    .getAll("programmeIds")
    .map((v) => String(v).trim())
    .filter(Boolean);

  const fallbackSingle = String(formData.get("programmeId") ?? "").trim();
  const uniqueProgrammeIds = Array.from(
    new Set(rawProgrammeIds.length > 0 ? rawProgrammeIds : fallbackSingle ? [fallbackSingle] : []),
  );

  const parsed = registerLinkedChildSchema.safeParse({
    studentId: formData.get("studentId"),
    programmeIds: uniqueProgrammeIds,
    learningLevel: formData.get("learningLevel") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Check your registration details.",
    };
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const link = await tx.parentStudent.findUnique({
        where: {
          parentId_studentId: {
            parentId: actor.profile.id,
            studentId: parsed.data.studentId,
          },
        },
        select: {
          student: {
            select: {
              id: true,
              fullName: true,
              role: true,
              isActive: true,
              user: { select: { emailVerifiedAt: true } },
            },
          },
        },
      });

      if (
        !link?.student ||
        link.student.role !== "STUDENT" ||
        !link.student.isActive ||
        !link.student.user.emailVerifiedAt
      ) {
        return "invalid-child" as const;
      }

      const activeProgrammes = await tx.programme.findMany({
        where: {
          id: { in: parsed.data.programmeIds },
          isActive: true,
        },
        select: { id: true, title: true },
      });

      if (activeProgrammes.length === 0) {
        return "invalid-programme" as const;
      }

      const existingRegs = await tx.programmeRegistration.findMany({
        where: {
          studentProfileId: link.student.id,
          programmeId: { in: activeProgrammes.map((p) => p.id) },
          status: { in: ["PENDING_REVIEW", "APPROVED", "WAITLISTED"] },
        },
        select: { programmeId: true },
      });

      const alreadyRegisteredSet = new Set(existingRegs.map((r) => r.programmeId));
      const toCreate = activeProgrammes.filter((p) => !alreadyRegisteredSet.has(p.id));

      if (toCreate.length === 0) {
        return "all-duplicates" as const;
      }

      await tx.programmeRegistration.createMany({
        data: toCreate.map((prog) => ({
          programmeId: prog.id,
          applicantProfileId: actor.profile.id,
          studentProfileId: link.student.id,
          applicantName: actor.profile.fullName,
          applicantEmail: actor.authEmail,
          applicantPhone: actor.profile.phone,
          studentName: link.student.fullName,
          learningLevel: parsed.data.learningLevel || null,
          notes: parsed.data.notes || null,
          status: "PENDING_REVIEW",
          paymentState: "UNPAID",
        })),
      });

      return {
        status: "created" as const,
        studentName: link.student.fullName,
        createdCount: toCreate.length,
        skippedCount: activeProgrammes.length - toCreate.length,
      };
    });

    if (outcome === "invalid-child") {
      return {
        status: "error",
        message: "Select a verified, active child linked to your parent account.",
      };
    }

    if (outcome === "invalid-programme") {
      return {
        status: "error",
        message: "None of the selected programmes are currently active.",
      };
    }

    if (outcome === "all-duplicates") {
      return {
        status: "error",
        message:
          "This child already has active or pending registrations for all selected programmes.",
      };
    }

    revalidatePath("/portal/parent");
    revalidatePath("/portal/parent/programmes");
    revalidatePath("/portal/parent/children");
    revalidatePath("/portal/admin/registrations");
    revalidatePath("/portal/student");

    const skippedNote =
      outcome.skippedCount > 0
        ? ` (${outcome.skippedCount} already registered skipped)`
        : "";

    return {
      status: "success",
      message: `Submitted ${outcome.createdCount} programme ${
        outcome.createdCount === 1 ? "registration" : "registrations"
      } for ${outcome.studentName}${skippedNote}.`,
    };
  } catch {
    return {
      status: "error",
      message: "Could not submit registrations right now. Please try again.",
    };
  }
}
