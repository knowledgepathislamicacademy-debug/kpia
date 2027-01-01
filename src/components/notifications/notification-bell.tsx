"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/(portal)/portal/parent/notifications/actions";

import { NotificationBadge } from "./notification-badge";
import { sanitizeInternalHref } from "@/lib/notifications/href";

export interface NotificationPreviewItem {
  id: string;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

export function NotificationBell({
  unreadCount,
  items,
  inboxHref = "/portal/parent/notifications",
}: {
  unreadCount: number;
  items: NotificationPreviewItem[];
  inboxHref?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  function handleMarkAll() {
    startTransition(async () => {
      await markAllNotificationsReadAction();
      router.refresh();
    });
  }

  function handleOpenItem(item: NotificationPreviewItem) {
    const target = sanitizeInternalHref(item.href);
    setOpen(false);
    if (!item.readAt) {
      startTransition(async () => {
        await markNotificationReadAction(item.id);
        router.push(target);
        router.refresh();
      });
      return;
    }
    router.push(target);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Notifications"
        className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-muted"
      >
        <Bell className="size-4 text-brand" aria-hidden="true" />
        <NotificationBadge count={unreadCount} />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="absolute right-0 z-50 mt-2 w-80 rounded-2xl border border-border bg-card p-3 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-border/70 pb-2">
            <span className="text-xs font-bold text-foreground">
              Notifications
            </span>
            {unreadCount > 0 ? (
              <button
                type="button"
                disabled={pending}
                onClick={handleMarkAll}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:underline disabled:opacity-50"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" />
                Mark all read
              </button>
            ) : null}
          </div>

          <ul className="mt-2 max-h-72 divide-y divide-border/60 overflow-y-auto text-xs">
            {items.length ? (
              items.map((item) => (
                <li key={item.id} className="py-2">
                  <button
                    type="button"
                    onClick={() => handleOpenItem(item)}
                    className="block w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`font-semibold ${
                          item.readAt
                            ? "text-muted-foreground"
                            : "text-foreground"
                        }`}
                      >
                        {item.title}
                      </p>
                      {!item.readAt ? (
                        <span className="mt-1 size-2 shrink-0 rounded-full bg-brand" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                      {item.body}
                    </p>
                  </button>
                </li>
              ))
            ) : (
              <li className="py-6 text-center text-muted-foreground">
                No notifications yet.
              </li>
            )}
          </ul>

          <div className="mt-2 border-t border-border/70 pt-2 text-center">
            <Link
              href={inboxHref}
              onClick={() => setOpen(false)}
              className="text-[11px] font-semibold text-brand hover:underline"
            >
              Open notification centre
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
