




"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { MotionConfig } from "motion/react";
import { ShieldAlert } from "lucide-react";
import type { AccountApprovalStatus, UserRole } from "@/generated/prisma/client";
import { DASHBOARD_NAVIGATION } from "@/config/dashboard-navigation";
import {
  DashboardHeader,
  type HeaderNotificationsData,
} from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { RestrictedAccessQueryBridge } from "@/components/dashboard/restricted-access-query-bridge";

interface DashboardShellProps {
  role: UserRole;
  user: {
    id?: string;
    fullName: string;
    email: string;
    avatarPath?: string | null;
  };
  approvalStatus: AccountApprovalStatus;
  notifications?: HeaderNotificationsData;
  children: ReactNode;
}

export function DashboardShell({
  role,
  user,
  approvalStatus,
  notifications,
  children,
}: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accessDialogOpen, setAccessDialogOpen] = useState(false);
  const [restrictedArea, setRestrictedArea] = useState("this section");
  const accessDialogCloseRef = useRef<HTMLButtonElement>(null);
  const items = DASHBOARD_NAVIGATION[role];
  const accessPending = approvalStatus !== "APPROVED";
  const accessRejected = approvalStatus === "REJECTED";
  const showRestrictedAccess = useCallback(
    (area: string) => {
      if (!accessPending) return;
      setRestrictedArea(area);
      setAccessDialogOpen(true);
    },
    [accessPending],
  );

  useEffect(() => {
    const breakpoint = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    breakpoint.addEventListener("change", closeOnDesktop);
    return () => breakpoint.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen || accessDialogOpen ? "hidden" : "";
    if (!mobileOpen) return () => { document.body.style.overflow = ""; };

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const sidebar = document.getElementById("dashboard-sidebar");
    const getFocusable = () => Array.from(sidebar?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? []).filter((element) => element.getClientRects().length > 0);
    getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [accessDialogOpen, mobileOpen]);

  useEffect(() => {
    if (!accessDialogOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    accessDialogCloseRef.current?.focus();
    const handleDialogKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccessDialogOpen(false);
      } else if (event.key === "Tab") {
        event.preventDefault();
        accessDialogCloseRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleDialogKeys);
    return () => {
      document.removeEventListener("keydown", handleDialogKeys);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [accessDialogOpen]);

  return (
    <div className="min-h-screen bg-background  text-foreground">
      <div inert={accessDialogOpen} aria-hidden={accessDialogOpen} className="min-h-screen">
        <MotionConfig reducedMotion="user">
          <DashboardSidebar
            role={role}
            items={items}
            user={user}
            approvalStatus={approvalStatus}
            unreadNotifications={notifications?.unreadCount ?? 0}
            collapsed={collapsed}
            mobileOpen={mobileOpen}
            onRestrictedAccess={(area) => {
              setMobileOpen(false);
              showRestrictedAccess(area);
            }}
            onToggleCollapse={() => setCollapsed((current) => !current)}
            onCloseMobile={() => setMobileOpen(false)}
          />
        </MotionConfig>
        <div inert={mobileOpen || accessDialogOpen} aria-hidden={mobileOpen || accessDialogOpen} className={`min-h-screen transition-[padding] rounded-t-2xl  duration-300 ease-out motion-reduce:transition-none ${collapsed ? "lg:pl-[5.25rem]" : "lg:pl-64"}`}>
          <DashboardHeader
            role={role}
            items={items}
            user={user}
            notifications={notifications}
            mobileOpen={mobileOpen}
            onToggleMobile={() => setMobileOpen((current) => !current)}
          />
          <main id="dashboard-content" className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8  ">
            {accessPending && (
              <div role="status" className="mb-6 flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-foreground">
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
                <p>
                  <span className="font-semibold">{accessRejected ? "Account access needs review." : "Your account is awaiting academy approval."}</span>{" "}
                  {accessRejected ? "Your dashboard overview is available; contact the academy about restricted sections." : "Your dashboard overview is available now. Other sections unlock after an administrator approves your account."}
                </p>
              </div>
            )}
            <Suspense fallback={null}>
              <RestrictedAccessQueryBridge onRestrictedAccess={showRestrictedAccess} />
            </Suspense>
            {children}
          </main>
        </div>
      </div>
      {accessDialogOpen && accessPending && (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="restricted-access-title"
          aria-describedby="restricted-access-description"
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              event.preventDefault();
              accessDialogCloseRef.current?.focus();
            }
          }}
          className="fixed inset-0 z-[100] flex min-h-screen items-center justify-center overflow-y-auto bg-charcoal/25 px-4 py-8  backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold"><ShieldAlert className="size-6" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-gold">KPIA account access</p>
                <h2 id="restricted-access-title" className="mt-1 text-xl font-bold tracking-tight">{accessRejected ? "Access needs review" : "This area is locked"}</h2>
              </div>
            </div>
            <p id="restricted-access-description" className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {accessRejected
                ? `You cannot open ${restrictedArea} because this account is not approved. Please contact the academy for help.`
                : `You can view your dashboard overview. ${restrictedArea} and other academy features will become available after an administrator approves your account.`}
            </p>
            <button ref={accessDialogCloseRef} type="button" onClick={() => setAccessDialogOpen(false)} className="mt-6 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Return to dashboard</button>
          </div>
        </section>
      )}
    </div>
  );
}
