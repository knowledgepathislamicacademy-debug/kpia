"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  deleteObjectFromR2,
  headObjectInR2,
  isAvatarKeyForProfile,
  MAX_AVATAR_BYTES,
} from "@/lib/storage/r2";

export interface AvatarActionResult {
  status: "success" | "error";
  message: string;
  avatarPath?: string | null;
}

export async function saveAvatarPathAction(
  key: string,
): Promise<AvatarActionResult> {
  const session = await requireVerifiedPortalAccess(
    ["ADMIN", "TUTOR", "PARENT", "STUDENT", "PROSPECT"],
    "Avatar",
  );

  if (!isAvatarKeyForProfile(key, session.profile.id)) {
    return { status: "error", message: "Invalid avatar reference." };
  }

  try {
    const objectMeta = await headObjectInR2(key);
    if (!objectMeta.exists) {
      return {
        status: "error",
        message: "Uploaded image was not found in storage.",
      };
    }
    if (
      typeof objectMeta.contentLength === "number" &&
      objectMeta.contentLength > MAX_AVATAR_BYTES
    ) {
      await deleteObjectFromR2(key).catch(() => {});
      return {
        status: "error",
        message: "Image must be 2 MB or smaller.",
      };
    }

    const existing = await prisma.profile.findUnique({
      where: { id: session.profile.id },
      select: { avatarPath: true },
    });

    await prisma.profile.update({
      where: { id: session.profile.id },
      data: { avatarPath: key },
    });

    if (existing?.avatarPath && existing.avatarPath !== key) {
      await deleteObjectFromR2(existing.avatarPath).catch(() => {});
    }

    revalidatePath("/portal", "layout");
    return {
      status: "success",
      message: "Profile picture updated.",
      avatarPath: key,
    };
  } catch (err) {
    console.error("[saveAvatarPathAction] failed:", err);
    return {
      status: "error",
      message: "Could not save profile picture. Please try again.",
    };
  }
}

export async function removeAvatarAction(): Promise<AvatarActionResult> {
  const session = await requireVerifiedPortalAccess(
    ["ADMIN", "TUTOR", "PARENT", "STUDENT", "PROSPECT"],
    "Avatar",
  );

  try {
    const existing = await prisma.profile.findUnique({
      where: { id: session.profile.id },
      select: { avatarPath: true },
    });

    await prisma.profile.update({
      where: { id: session.profile.id },
      data: { avatarPath: null },
    });

    if (existing?.avatarPath) {
      await deleteObjectFromR2(existing.avatarPath).catch(() => {});
    }

    revalidatePath("/portal", "layout");
    return {
      status: "success",
      message: "Profile picture removed.",
      avatarPath: null,
    };
  } catch (err) {
    console.error("[removeAvatarAction] failed:", err);
    return {
      status: "error",
      message: "Could not remove profile picture. Please try again.",
    };
  }
}
