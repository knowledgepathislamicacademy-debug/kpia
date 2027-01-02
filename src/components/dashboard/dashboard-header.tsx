"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import type { DashboardNavItem } from "@/config/dashboard-navigation";
import { DASHBOARD_ROLE_LABELS } from "@/config/dashboard-navigation";
import type { UserRole } from "@/generated/prisma/client";
import { signOutAction } from "@/app/(auth)/actions";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import {
  NotificationBell,
  type NotificationPreviewItem,
} from "@/components/notifications/notification-bell";

export interface HeaderNotificationsData {
  unreadCount: number;
  items: NotificationPreviewItem[];
  inboxHref: string;
}

interface DashboardHeaderProps {
  role: UserRole;
  items: DashboardNavItem[];
  user: {
    id?: string;
    fullName: string;
    email?: string;
    avatarPath?: string | null;
  };
  notifications?: HeaderNotificationsData;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

export function DashboardHeader({
  role,
  items,
  user,
  notifications,
  mobileOpen,
  onToggleMobile,
}: DashboardHeaderProps) {
  void notifications;

  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [isSigningOut, startSignOut] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  const currentItem = [...items]
    .reverse()
    .find(
      (item) =>
        pathname === item.href.split("?")[0] ||
        pathname.startsWith(`${item.href.split("?")[0]}/`),
    );
  const leafTitle = pathname
    .split("/")
    .filter(Boolean)
    .at(-1)
    ?.replaceAll("-", " ");
  const title =
    currentItem?.children?.find(
      (child) => pathname === child.href.split("?")[0],
    )?.label ??
    (currentItem && pathname !== currentItem.href
      ? leafTitle
      : currentItem?.label) ??
    "Overview";

  const initials =
    user.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "K";

  useEffect(() => {
    if (!menuOpen) return;

    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleSignOut = () => {
    startSignOut(async () => {
      setMenuOpen(false);
      await signOutAction();
    });
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-[4.25rem] items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobile}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="dashboard-sidebar"
          data-dashboard-menu-trigger="true"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          {mobileOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </button>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">
            {DASHBOARD_ROLE_LABELS[role]}
          </p>
          <h1 className="truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
            {title.charAt(0).toUpperCase() + title.slice(1)}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
            className="group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full border border-border/80 bg-card/80 py-1 pl-1.5 pr-2.5 transition-colors hover:border-brand/40 hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {user.id ? (
              <UserAvatar
                profileId={user.id}
                fullName={user.fullName}
                avatarPath={user.avatarPath}
                size="sm"
                className="size-8 ring-brand/20 transition-transform group-hover:scale-[1.03]"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand ring-1 ring-border/70"
              >
                {initials}
              </span>
            )}
            <span className="hidden max-w-44 truncate text-xs font-semibold text-foreground sm:inline">
              {user.fullName}
            </span>
            <ChevronDown
              className={`hidden size-3.5 text-muted-foreground transition-transform duration-150 sm:block ${
                menuOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              aria-label="Account actions"
              className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl ring-1 ring-black/5"
            >
              <div className="border-b border-border/70 px-3 py-2.5">
                <p className="truncate text-xs font-semibold text-foreground">
                  {user.fullName}
                </p>
                {user.email ? (
                  <p className="truncate text-[11px] text-muted-foreground">
                    {user.email}
                  </p>
                ) : null}
                <span className="mt-1.5 inline-flex rounded-md bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                  {DASHBOARD_ROLE_LABELS[role]}
                </span>
              </div>

              <div className="py-1">
                <Link
                  role="menuitem"
                  href="/portal"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LayoutDashboard
                    className="size-4 text-brand"
                    aria-hidden="true"
                  />
                  <span>Portal overview</span>
                </Link>

                {role === "ADMIN" ? (
                  <Link
                    role="menuitem"
                    href="/portal/admin/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Settings
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>Settings</span>
                  </Link>
                ) : null}

                <Link
                  role="menuitem"
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ExternalLink
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>View main website</span>
                </Link>
              </div>

              <div className="border-t border-border/70 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LogOut className="size-4 shrink-0" aria-hidden="true" />
                  <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
