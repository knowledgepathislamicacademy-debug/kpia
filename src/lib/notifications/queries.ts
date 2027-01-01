import "server-only";

import type { UserRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { NotificationPreviewItem } from "@/components/notifications/notification-bell";

export interface ShellNotificationProps {
  unreadCount: number;
  items: NotificationPreviewItem[];
  inboxHref: string;
}

function getInboxHrefForRole(role: UserRole): string {
  switch (role) {
    case "PARENT":
      return "/portal/parent/notifications";
    // case "ADMIN":
    //   return "/portal/admin";
    // case "TUTOR":
    //   return "/portal/tutor";
    // case "STUDENT":
    //   return "/portal/student";
    default:
      return "/portal";
  }
}

export async function getShellNotifications(
  recipientId: string,
  role: UserRole,
): Promise<ShellNotificationProps> {
  const [unreadCount, recent] = await Promise.all([
    prisma.notification.count({
      where: { recipientId, readAt: null },
    }),
    prisma.notification.findMany({
      where: { recipientId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        body: true,
        href: true,
        readAt: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    unreadCount,
    inboxHref: getInboxHrefForRole(role),
    items: recent.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      href: item.href,
      readAt: item.readAt ? item.readAt.toISOString() : null,
      createdAt: item.createdAt.toISOString(),
    })),
  };
}
