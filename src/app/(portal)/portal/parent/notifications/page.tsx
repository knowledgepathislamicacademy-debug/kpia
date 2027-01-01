import { DashboardContentBoundary } from "@/components/dashboard/dashboard-content-boundary";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { NotificationInbox } from "@/components/notifications/notification-inbox";

export default function ParentNotificationsPage() {
  return (
    <DashboardContentBoundary cards={2}>
      <ParentNotificationsContent />
    </DashboardContentBoundary>
  );
}

async function ParentNotificationsContent() {
  const session = await requireVerifiedPortalAccess(
    ["PARENT"],
    "Notifications",
  );

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { recipientId: session.profile.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({
      where: { recipientId: session.profile.id, readAt: null },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Notifications
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Payment confirmations, receipt review updates, and overdue tuition
          reminders.
        </p>
      </div>

      <NotificationInbox
        unreadCount={unreadCount}
        items={notifications.map((n) => ({
          id: n.id,
          category: n.category,
          title: n.title,
          body: n.body,
          href: n.href,
          emailStatus: n.emailStatus,
          readAt: n.readAt ? n.readAt.toISOString() : null,
          createdAt: n.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
