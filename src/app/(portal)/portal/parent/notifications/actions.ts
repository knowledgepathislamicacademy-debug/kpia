"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";


export async function markNotificationReadAction(notificationId: string) {
  const session = await requireAuthenticatedSession();
  const id = notificationId.trim();
  if (!id) return { ok: false };

  await prisma.notification.updateMany({
    where: {
      id,
      recipientId: session.profile.id,
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  revalidatePath("/portal");
  revalidatePath("/portal/parent/notifications");
  return { ok: true };
}

export async function markAllNotificationsReadAction() {
  const session = await requireAuthenticatedSession();

  await prisma.notification.updateMany({
    where: {
      recipientId: session.profile.id,
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  revalidatePath("/portal");
  revalidatePath("/portal/parent/notifications");
  return { ok: true };
}
