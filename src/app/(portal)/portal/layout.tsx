import { Suspense, type ReactNode } from "react";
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

async function PortalSessionGuard() {
  const session = await getCurrentSession();
  const sessionKey = session
    ? `${session.authUserId}:${session.profile.updatedAt?.getTime?.() ?? "active"}`
    : undefined;

  return <IdleSessionGuard timeoutMinutes={60} sessionKey={sessionKey} />;
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <PortalSessionGuard />
      </Suspense>
      {children}
    </>
  );
}
