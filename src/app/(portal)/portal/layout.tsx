import type { ReactNode } from "react";
import type { Metadata } from "next";

import { IdleSessionGuard } from "@/components/auth/idle-session-guard";
import { getCurrentSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function PortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getCurrentSession();
  const sessionKey = session
    ? `${session.authUserId}:${session.profile.updatedAt?.getTime?.() ?? "active"}`
    : undefined;

  return (
    <>
      <IdleSessionGuard timeoutMinutes={60} sessionKey={sessionKey} />
      {children}
    </>
  );
}
