import type { ReactNode } from "react";
import { IdleSessionGuard } from "@/components/auth/idle-session-guard";

import type { Metadata } from "next";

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


export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <IdleSessionGuard timeoutMinutes={60} />
      {children}
    </>
  );
}
