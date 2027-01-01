"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { createTutorHandoverSchema } from "@/validations/handovers";

export interface HandoverActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function createTutorHandoverAction(
  _previous: HandoverActionState,
  formData: FormData,
): Promise<HandoverActionState> {
  const actor = await requireVerifiedPortalAccess(["TUTOR"], "Handovers");

  const parsed = createTutorHandoverSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    milestone: formData.get("milestone"),
    summary: formData.get("summary"),
    nextSteps: formData.get("nextSteps"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid handover fields.",
    };
  }

  const classGroup = await prisma.classGroup.findUnique({
    where: { id: parsed.data.classGroupId },
    select: { id: true, tutorId: true, isActive: true },
  });

  if (!classGroup || !classGroup.isActive) {
    return { status: "error", message: "Cohort not found or inactive." };
  }

  if (classGroup.tutorId !== actor.profile.id) {
    return {
      status: "error",
      message: "You can only record handovers for your assigned cohorts.",
    };
  }

  await prisma.tutorHandover.create({
    data: {
      classGroupId: classGroup.id,
      tutorId: actor.profile.id,
      milestone: parsed.data.milestone,
      summary: parsed.data.summary,
      nextSteps: parsed.data.nextSteps,
    },
  });

  revalidatePath("/portal/tutor/classes");
  revalidatePath("/portal/tutor/handovers");
  revalidatePath("/portal/admin/classes");
  revalidatePath("/portal/admin/submissions");

  return {
    status: "success",
    message: "Handover entry appended (immutable).",
  };
}
