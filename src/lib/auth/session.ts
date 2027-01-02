

import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Profile, UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getRoleDashboardPath, hasRequiredRole } from "@/lib/auth/role-policy";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";

export interface AuthenticatedSession {
  authUserId: string;
  authEmail: string;
  profile: Profile;
  isEmailVerified: true;
}

export const getDefaultPortalRoute = () => "/portal";

export async function requireAuthenticatedSession() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireAuthenticatedRole(allowedRoles: readonly UserRole[]) {
  const session = await requireAuthenticatedSession();
  if (!hasRequiredRole(session.profile.role, allowedRoles)) redirect("/portal");
  return session;
}

export async function requireVerifiedPortalAccess(
  allowedRoles: readonly UserRole[],
  restrictedArea = "this section",
) {
  const session = await requireAuthenticatedRole(allowedRoles);
  if (session.profile.approvalStatus !== "APPROVED") {
    const area = restrictedArea.trim().slice(0, 80) || "this section";
    const query = new URLSearchParams({ access: "approval-required", area });
    redirect(`${getRoleDashboardPath(session.profile.role)}?${query.toString()}`);
  }
  return session;
}

async function findUserForSession(id: string) {
  try {
    return await prisma.user.findUnique({
      where: { id },
      include: { profile: true },
    });
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "P1017" || code === "P1001") {
      return await prisma.user.findUnique({
        where: { id },
        include: { profile: true },
      });
    }
    throw err;
  }
}

export const getCurrentSession = cache(
  async (): Promise<AuthenticatedSession | null> => {
    if (!isApprovedAuthDatabaseConfigured()) return null;

    await connection();

    const session = await auth();
    const id = session?.user?.id;
    if (!id || typeof session.user.sessionVersion !== "number") return null;

    const user = await findUserForSession(id);
    if (
      !user ||
      !user.profile ||
      !user.emailVerifiedAt ||
      !user.profile.isActive ||
      user.sessionVersion !== session.user.sessionVersion
    ) {
      return null;
    }

    return {
      authUserId: user.id,
      authEmail: user.email,
      profile: user.profile,
      isEmailVerified: true,
    };
  },
);
