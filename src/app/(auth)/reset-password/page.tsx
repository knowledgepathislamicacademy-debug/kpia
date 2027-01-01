// import type { Metadata } from "next";
// import Link from "next/link";
// import { Suspense } from "react";

// import { ACADEMY_CONFIG } from "@/config/academy";
// import { AuthShell } from "@/components/auth/auth-shell";
// import { ResetPasswordForm } from "@/components/auth/reset-password-form";
// import { prisma } from "@/lib/prisma";
// import { hashAuthToken } from "@/lib/auth/tokens";
// import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";

// export const metadata: Metadata = {
//   title: "Choose a New Password",
//   description: `Set a new password for ${ACADEMY_CONFIG.brand.fullName}.`,
//   referrer: "no-referrer",
//   robots: { index: false, follow: false },
// };

// interface ResetPasswordPageProps { searchParams: Promise<{ token?: string }> }

// export default function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
//   return (
//     <Suspense fallback={
//       <AuthShell
//         headline="Secure your"
//         highlight="account again."
//         description="Choose a new password to continue your learning journey."
//         cardTitle="Reset your password"
//         cardSubtitle="Checking your recovery session…"
//       >
//         <p role="status" className="text-center text-sm text-muted-foreground">Checking your recovery session…</p>
//       </AuthShell>
//     }>
//       <ResetPasswordContent searchParams={searchParams} />
//     </Suspense>
//   );
// }

// async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
//   const params = await searchParams;
//   const token = params.token ?? "";
//   const canReset = isApprovedAuthDatabaseConfigured() && token.length >= 30 && token.length <= 100
//     ? Boolean(await prisma.authToken.findFirst({ where: { tokenHash: hashAuthToken(token), purpose: "PASSWORD_RESET", consumedAt: null, expiresAt: { gt: new Date() }, user: { emailVerifiedAt: { not: null }, profile: { isActive: true } } }, select: { id: true } }))
//     : false;

//   return (
//     <AuthShell
//       headline="Secure your"
//       highlight="account again."
//       description="Choose a new password to continue your learning journey."
//       cardTitle={canReset ? "Set a new password" : "Recovery link expired"}
//       cardSubtitle={canReset ? "Your recovery session is ready." : "Request a fresh link to continue."}
//     >
//       {canReset ? <ResetPasswordForm token={token} /> : (
//     <div className="space-y-4 text-center">
//       <p role="status" className="text-sm leading-relaxed text-muted-foreground">
//         This link is invalid, expired, or has already been used. Open a current recovery link or request a fresh one.
//       </p>
//       <Link className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href="/forgot-password">
//         Request a new link
//       </Link>
//     </div>
//       )}
//     </AuthShell>
//   );
// }

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import { ACADEMY_CONFIG } from "@/config/academy";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { prisma } from "@/lib/prisma";
import { hashAuthToken } from "@/lib/auth/tokens";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";

export const metadata: Metadata = {
  title: "Choose a New Password",
  description: `Set a new password for ${ACADEMY_CONFIG.brand.fullName}.`,
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <Suspense
      fallback={
        <AuthShell
          headline="Secure your"
          highlight="account again."
          description="Choose a new password to continue your learning journey."
          cardTitle="Reset your password"
          cardSubtitle="Checking your recovery session…"
        >
          <p
            role="status"
            className="text-center text-sm text-muted-foreground"
          >
            Checking your recovery session…
          </p>
        </AuthShell>
      }
    >
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
  await connection();

  const params = await searchParams;
  const token = params.token ?? "";
  const now = new Date();

  const canReset =
    isApprovedAuthDatabaseConfigured() &&
    token.length >= 30 &&
    token.length <= 100
      ? Boolean(
          await prisma.authToken.findFirst({
            where: {
              tokenHash: hashAuthToken(token),
              purpose: "PASSWORD_RESET",
              consumedAt: null,
              expiresAt: { gt: now },
              user: {
                emailVerifiedAt: { not: null },
                profile: { isActive: true },
              },
            },
            select: { id: true },
          }),
        )
      : false;

  return (
    <AuthShell
      headline="Secure your"
      highlight="account again."
      description="Choose a new password to continue your learning journey."
      cardTitle={canReset ? "Set a new password" : "Recovery link expired"}
      cardSubtitle={
        canReset
          ? "Your recovery session is ready."
          : "Request a fresh link to continue."
      }
    >
      {canReset ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="space-y-4 text-center">
          <p
            role="status"
            className="text-sm leading-relaxed text-muted-foreground"
          >
            This link is invalid, expired, or has already been used. Open a
            current recovery link or request a fresh one.
          </p>
          <Link
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground hover:bg-brand/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href="/forgot-password"
          >
            Request a new link
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
