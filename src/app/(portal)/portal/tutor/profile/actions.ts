// src/app/(portal)/portal/tutor/profile/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import type { ParentProfileActionState } from "@/app/(portal)/portal/parent/profile/actions";

const tutorProfileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long.")
    .optional()
    .or(z.literal("")),
  timezone: z
    .string()
    .trim()
    .min(2, "Select a timezone.")
    .max(64, "Timezone is too long."),
});

export async function updateTutorProfileAction(
  _previous: ParentProfileActionState,
  formData: FormData,
): Promise<ParentProfileActionState> {
  const actor = await requireVerifiedPortalAccess(["TUTOR"], "Profile");

  const parsed = tutorProfileUpdateSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    timezone: formData.get("timezone"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Please check your profile details and try again.",
    };
  }

  try {
    await prisma.profile.update({
      where: { id: actor.profile.id },
      data: {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone ? parsed.data.phone : "",
        timezone: parsed.data.timezone,
      },
    });

    revalidatePath("/portal/tutor");
    revalidatePath("/portal/tutor/profile");
    revalidatePath("/portal/tutor/schedule");
    revalidatePath("/portal", "layout");

    return {
      status: "success",
      message: "Your profile details have been updated.",
    };
  } catch (err) {
    console.error("[updateTutorProfileAction] failed:", err);
    return {
      status: "error",
      message: "Could not update your profile right now. Please try again.",
    };
  }
}
