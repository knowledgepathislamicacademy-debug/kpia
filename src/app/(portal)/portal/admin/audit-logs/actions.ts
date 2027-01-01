"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";

export interface AuditLogActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function clearAdminAuditLogsAction(
  _previous: AuditLogActionState,
): Promise<AuditLogActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Audit logs");

  try {
    const deletedCount = await prisma.$transaction(async (tx) => {
      const deleted = await tx.adminAuditLog.deleteMany({});

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          action: "PROFILE_ADMINISTRATION_UPDATED",
          changes: {
            operation: "AUDIT_LOGS_CLEARED",
            clearedCount: deleted.count,
          } as Prisma.InputJsonObject,
        },
      });

      return deleted.count;
    });

    revalidatePath("/portal/admin/audit-logs");
    revalidatePath("/portal/admin/settings");

    return {
      status: "success",
      message: `Cleared ${deletedCount} audit log ${deletedCount === 1 ? "entry" : "entries"}.`,
    };
  } catch (err) {
    console.error("[clearAdminAuditLogsAction] failed:", err);
    return {
      status: "error",
      message: "Could not clear audit logs. Please try again.",
    };
  }
}
