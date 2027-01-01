"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/(portal)/portal/parent/notifications/actions";
import { NotificationPreviewItem } from "@/components/notifications/notification-bell";
import { sanitizeInternalHref } from "@/lib/notifications/href";


export interface NotificationInboxItem extends NotificationPreviewItem {
  category: string;
  emailStatus: string;
}

export function NotificationInbox({
  items,
  unreadCount,
}: {
  items: NotificationInboxItem[];
  unreadCount: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function markOne(id: string) {
    startTransition(async () => {
      await markNotificationReadAction(id);
      router.refresh();
    });
  }

  function markAll() {
    startTransition(async () => {
      await markAllNotificationsReadAction();
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending || unreadCount === 0}
          onClick={markAll}
          className="gap-1.5"
        >
          <CheckCheck className="size-3.5" aria-hidden="true" />
          Mark all read
        </Button>
      </div>

      {items.length ? (
        <ul className="divide-y divide-border/70 rounded-2xl border border-border/80 bg-card shadow-sm">
          {items.map((item) => {
            const href = sanitizeInternalHref(item.href);
            return (
              <li
                key={item.id}
                className={`flex flex-wrap items-start justify-between gap-3 px-5 py-4 text-xs ${
                  item.readAt ? "bg-card" : "bg-brand/5"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground">
                      {item.category}
                    </span>
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                  </div>
                  <p className="text-muted-foreground">{item.body}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString("en-NG")} · Email:{" "}
                    {item.emailStatus}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={href}
                    className="inline-flex h-8 items-center rounded-lg border border-border bg-background px-3 font-semibold text-foreground hover:bg-muted"
                  >
                    Open
                  </Link>
                  {!item.readAt ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => markOne(item.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand px-3 font-semibold text-brand-foreground hover:bg-brand/90 disabled:opacity-50"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                      Mark read
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-2xl border border-border/80 bg-card p-6 text-sm text-muted-foreground">
          No notifications yet.
        </div>
      )}
    </div>
  );
}
