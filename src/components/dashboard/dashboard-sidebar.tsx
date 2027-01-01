"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  ExternalLink,
  LockKeyhole,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import type { MouseEvent } from "react";
import type { DashboardNavItem } from "@/config/dashboard-navigation";
import type {
  AccountApprovalStatus,
  UserRole,
} from "@/generated/prisma/client";
import { canAccessDashboardDestination } from "@/lib/auth/role-policy";
import { NotificationBadge } from "@/components/notifications/notification-badge";
import { BrandLogo } from "@/components/brand-logo";
import { UserAvatar } from "./user-avatar";
import Image from "next/image";

interface DashboardSidebarProps {
  role: UserRole;
  items: DashboardNavItem[];
  user: {
    id?: string;
    fullName: string;
    email: string;
    avatarPath?: string | null;
  };
  approvalStatus: AccountApprovalStatus;
  unreadNotifications?: number;
  logoVersion?: string | number | null;
  collapsed: boolean;
  mobileOpen: boolean;
  onRestrictedAccess: (area: string) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

function routeMatches(pathname: string, href: string) {
  const path = href.split("?")[0];
  return (
    pathname === path || (path !== "/portal" && pathname.startsWith(`${path}/`))
  );
}

export function DashboardSidebar({
  role,
  items,
  user,
  approvalStatus,
  unreadNotifications = 0,
  logoVersion,
  collapsed,
  mobileOpen,
  onRestrictedAccess,
  onToggleCollapse,
  onCloseMobile,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const overviewHref = items.find((item) => item.id === "overview")?.href;
  const accessPending = approvalStatus !== "APPROVED";
  const [expandedGroup, setExpandedGroup] = useState<string | false | null>(
    null,
  );
  const [flyout, setFlyout] = useState<{ id: string; top: number } | null>(
    null,
  );
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const getFlyoutTop = (element: HTMLElement) =>
    Math.max(
      12,
      Math.min(element.getBoundingClientRect().top, window.innerHeight - 240),
    );

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const clearCloseTimer = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const scheduleFlyoutClose = () => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setFlyout(null), 180);
  };

  const activeGroup = items.find((item) =>
    item.children?.some((child) => routeMatches(pathname, child.href)),
  )?.id;

  const handleNavigate = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string,
  ) => {
    if (
      !canAccessDashboardDestination(
        approvalStatus,
        href,
        overviewHref ?? "/portal",
      )
    ) {
      event.preventDefault();
      onCloseMobile();
      onRestrictedAccess(label);
      return;
    }
    onCloseMobile();
  };

  const isCollapsedDesktop = collapsed && !mobileOpen;

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          className="fixed inset-0 z-40 bg-charcoal/55 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="dashboard-sidebar"
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen || undefined}
        aria-label={`${role.toLowerCase()} dashboard navigation`}
        data-mobile-open={mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(19rem,88vw)] flex-col border-r border-border bg-card text-card-foreground shadow-xl transition-[width,transform] duration-300 ease-out motion-reduce:transition-none lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-[5.25rem]" : "lg:w-64"}`}
      >
        <div
          className={`flex h-[4.5rem] items-center border-b border-border/80 px-4 ${
            collapsed ? "lg:justify-center lg:px-2" : "justify-between gap-2"
          }`}
        >
          <Link
            href="/portal"
            onClick={onCloseMobile}
            aria-label="Knowledge Path Islamic Academy portal home"
            className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isCollapsedDesktop ? (
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full shadow-xs">
                <Image
                  src="/images/logo-kpia.webp"
                  alt="Knowledge Path Islamic Academy logo"
                  fill
                  className="object-contain object-center"
                  priority
                />
              </span>
            ) : (
              <>
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full shadow-xs">
                  <Image
                    src="/images/logo-kpia.webp"
                    alt="Knowledge Path Islamic Academy logo"
                    fill
                    className="object-contain object-center "
                    priority
                  />
                </span>

                <span className="min-w-0 leading-tight">
                  <span className="block text-[12px] font-bold text-foreground">
                    Knowledge Path
                  </span>
                  <span className="block text-[11px] font-medium text-muted-foreground">
                    Islamic Academy
                  </span>
                </span>
              </>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            className="hidden size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </button>
        </div>

        <nav
          aria-label="Main dashboard"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
        >
          {items.map((item) => {
            const Icon = item.icon;
            const active =
              (item.id === "overview"
                ? pathname === item.href
                : routeMatches(pathname, item.href)) ||
              Boolean(
                item.children?.some((child) =>
                  routeMatches(pathname, child.href),
                ),
              );
            const isExpanded =
              expandedGroup === item.id ||
              (expandedGroup === null && activeGroup === item.id);
            const showLabels = !collapsed || mobileOpen;
            const itemRestricted = !canAccessDashboardDestination(
              approvalStatus,
              item.href,
              overviewHref ?? "/portal",
            );
            const showNotifBadge =
              item.id === "notifications" && unreadNotifications > 0;

            return (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={(event) => {
                  if (collapsed && !mobileOpen) {
                    clearCloseTimer();
                    setFlyout({
                      id: item.id,
                      top: getFlyoutTop(event.currentTarget),
                    });
                  }
                }}
                onMouseLeave={() => {
                  if (collapsed && !mobileOpen) scheduleFlyoutClose();
                }}
                onFocus={(event) => {
                  if (collapsed && !mobileOpen) {
                    clearCloseTimer();
                    setFlyout({
                      id: item.id,
                      top: getFlyoutTop(event.currentTarget),
                    });
                  }
                }}
                onBlur={() => {
                  if (collapsed && !mobileOpen) scheduleFlyoutClose();
                }}
              >
                <div className="flex items-center gap-1">
                  <motion.div
                    whileHover={{ x: 2 }}
                    transition={{ duration: 0.16 }}
                    className="min-w-0 flex-1"
                  >
                    <Link
                      href={item.href}
                      onClick={(event) =>
                        handleNavigate(event, item.href, item.label)
                      }
                      aria-current={active ? "page" : undefined}
                      aria-disabled={itemRestricted || undefined}
                      aria-label={
                        showLabels
                          ? itemRestricted
                            ? `${item.label}, available after account approval`
                            : undefined
                          : `${item.label}${itemRestricted ? ", available after account approval" : ""}`
                      }
                      title={
                        !showLabels || itemRestricted
                          ? `${item.label}${itemRestricted ? " · available after approval" : ""}`
                          : undefined
                      }
                      className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        active
                          ? "bg-brand/10 text-brand"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      } ${itemRestricted ? "opacity-80" : ""} ${showLabels ? "" : "justify-center px-0"}`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand"
                        />
                      )}
                      <span className="relative shrink-0">
                        <Icon className="size-[1.125rem]" aria-hidden="true" />
                        {!showLabels && showNotifBadge ? (
                          <span
                            aria-hidden="true"
                            className="absolute -right-1 -top-1 size-2 rounded-full bg-brand ring-2 ring-card"
                          />
                        ) : null}
                      </span>
                      {showLabels && (
                        <span className="truncate">{item.label}</span>
                      )}
                      {showLabels && showNotifBadge ? (
                        <span className="ml-auto">
                          <NotificationBadge count={unreadNotifications} />
                        </span>
                      ) : null}
                      {showLabels && itemRestricted && (
                        <LockKeyhole
                          className={`${showNotifBadge ? "size-3.5 shrink-0 text-gold" : "ml-auto size-3.5 shrink-0 text-gold"}`}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </motion.div>
                  {showLabels && item.children?.length ? (
                    <button
                      type="button"
                      aria-label={`${isExpanded ? "Collapse" : "Expand"} ${item.label} links`}
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedGroup(isExpanded ? false : item.id)
                      }
                      className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.18 }}
                        aria-hidden="true"
                      >
                        <ChevronDown className="size-4" />
                      </motion.span>
                    </button>
                  ) : null}
                </div>

                {showLabels && item.children?.length ? (
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="ml-5 mt-1 space-y-1 border-l border-border pl-4">
                          {item.children.map((child) => {
                            const childActive = routeMatches(
                              pathname,
                              child.href,
                            );
                            return (
                              <Link
                                key={child.id}
                                href={child.href}
                                onClick={(event) =>
                                  handleNavigate(event, child.href, child.label)
                                }
                                aria-current={childActive ? "page" : undefined}
                                aria-disabled={accessPending || undefined}
                                className={`flex min-h-9 items-center gap-2 rounded-lg px-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${childActive ? "bg-brand/10 font-semibold text-brand" : "text-muted-foreground hover:bg-muted hover:text-foreground"} ${accessPending ? "opacity-80" : ""}`}
                              >
                                {child.label}
                                {accessPending && (
                                  <LockKeyhole
                                    className="ml-auto size-3.5 text-gold"
                                    aria-hidden="true"
                                  />
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div
          className={`mx-3 mb-3 flex items-center gap-3 rounded-xl bg-muted/70 p-2 ${
            isCollapsedDesktop ? "lg:justify-center lg:px-1" : ""
          }`}
        >
          {user.id ? (
            <UserAvatar
              profileId={user.id}
              fullName={user.fullName}
              avatarPath={user.avatarPath}
              size="sm"
              className="size-9"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-brand-foreground"
            >
              {user.fullName
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join("") || "K"}
            </span>
          )}
          {!isCollapsedDesktop && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">
                {user.fullName}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {user.email}
              </span>
            </span>
          )}
        </div>
      </aside>

      <AnimatePresence>
        {isCollapsedDesktop &&
          flyout &&
          (() => {
            const item = items.find((entry) => entry.id === flyout.id);
            if (!item) return null;
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                role="group"
                aria-label={`${item.label} navigation`}
                initial={{ opacity: 0, x: -8, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -6, scale: 0.98 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                style={{ top: flyout.top }}
                onMouseEnter={clearCloseTimer}
                onMouseLeave={scheduleFlyoutClose}
                onFocus={clearCloseTimer}
                onBlur={scheduleFlyoutClose}
                className="fixed left-[5rem] z-[60] w-60 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl"
              >
                <Link
                  href={item.href}
                  onClick={(event) =>
                    handleNavigate(event, item.href, item.label)
                  }
                  aria-disabled={
                    !canAccessDashboardDestination(
                      approvalStatus,
                      item.href,
                      overviewHref ?? "/portal",
                    ) || undefined
                  }
                  className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-brand hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                  {item.id === "notifications" && unreadNotifications > 0 ? (
                    <span className="ml-auto">
                      <NotificationBadge count={unreadNotifications} />
                    </span>
                  ) : null}
                  {accessPending && item.href !== overviewHref && (
                    <LockKeyhole
                      className="size-3.5 text-gold"
                      aria-hidden="true"
                    />
                  )}
                </Link>
                {item.children?.map((child) => (
                  <Link
                    key={child.id}
                    href={child.href}
                    onClick={(event) =>
                      handleNavigate(event, child.href, child.label)
                    }
                    aria-disabled={accessPending || undefined}
                    className="mt-1 flex min-h-9 items-center gap-2 rounded-lg px-3 pl-9 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {child.label}
                    {accessPending && (
                      <LockKeyhole
                        className="ml-auto size-3.5 text-gold"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                ))}
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </>
  );
}
