"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  adminUserUpdateSchema,
  canChangeAdminAccess,
} from "@/validations/admin-users";

export interface AdminUserActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function updateAdminUserAction(
  _previous: AdminUserActionState,
  formData: FormData,
): Promise<AdminUserActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "User accounts");
  const parsed = adminUserUpdateSchema.safeParse({
    profileId: formData.get("profileId"),
    role: formData.get("role"),
    approvalStatus: formData.get("approvalStatus"),
    isActive: formData.get("isActive"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "The account update was invalid. Refresh and try again.",
    };
  }

  try {
    const result = await prisma.$transaction(
      async (tx) => {
        const target = await tx.profile.findUnique({
          where: { id: parsed.data.profileId },
          select: {
            id: true,
            role: true,
            approvalStatus: true,
            isActive: true,
            user: { select: { emailVerifiedAt: true } },
          },
        });
        if (!target) return "missing" as const;

        const before = {
          role: target.role,
          approvalStatus: target.approvalStatus,
          isActive: target.isActive,
        };
        const after = {
          role: parsed.data.role,
          approvalStatus: parsed.data.approvalStatus,
          isActive: parsed.data.isActive,
        };
        if (
          before.role === after.role &&
          before.approvalStatus === after.approvalStatus &&
          before.isActive === after.isActive
        ) {
          return "unchanged" as const;
        }

        const targetIsActiveAdmin =
          target.role === "ADMIN" &&
          target.approvalStatus === "APPROVED" &&
          target.isActive &&
          target.user.emailVerifiedAt !== null;
        const targetWillRemainActiveAdmin =
          parsed.data.role === "ADMIN" &&
          parsed.data.approvalStatus === "APPROVED" &&
          parsed.data.isActive &&
          target.user.emailVerifiedAt !== null;

        const activeAdminCount = targetIsActiveAdmin
          ? await tx.profile.count({
              where: {
                role: "ADMIN",
                approvalStatus: "APPROVED",
                isActive: true,
                user: { is: { emailVerifiedAt: { not: null } } },
              },
            })
          : 0;

        if (
          !canChangeAdminAccess({
            actorProfileId: actor.profile.id,
            targetProfileId: target.id,
            targetIsActiveAdmin,
            targetWillRemainActiveAdmin,
            activeAdminCount,
          })
        ) {
          return "protected-admin" as const;
        }

        await tx.profile.update({ where: { id: target.id }, data: after });
        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: target.id,
            action: "PROFILE_ADMINISTRATION_UPDATED",
            changes: { before, after } as Prisma.InputJsonObject,
          },
        });
        return "updated" as const;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    if (result === "missing") {
      return { status: "error", message: "That account could not be found." };
    }
    if (result === "protected-admin") {
      return {
        status: "error",
        message:
          "You cannot change your own access or remove the last active administrator.",
      };
    }
    if (result === "unchanged") {
      return { status: "success", message: "No account changes were needed." };
    }

    revalidatePath("/portal/admin");
    revalidatePath("/portal/admin/users");
    revalidatePath("/portal/admin/tutors");
    revalidatePath("/portal/admin/audit-logs");
    revalidatePath("/portal/tutor");
    return {
      status: "success",
      message: "Account access updated and recorded.",
    };
  } catch {
    return {
      status: "error",
      message:
        "The account could not be updated. Please retry; no partial changes were saved.",
    };
  }
}

export async function deleteAdminUserAction(
  _previous: AdminUserActionState,
  formData: FormData,
): Promise<AdminUserActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "User accounts");
  const profileId = String(formData.get("profileId") ?? "").trim();

  if (!profileId) {
    return { status: "error", message: "Invalid account reference." };
  }

  try {
    const result = await prisma.$transaction(
      async (tx) => {
        const target = await tx.profile.findUnique({
          where: { id: profileId },
          select: {
            id: true,
            userId: true,
            fullName: true,
            role: true,
            approvalStatus: true,
            isActive: true,
            user: { select: { email: true, emailVerifiedAt: true } },
            _count: {
              select: {
                tutorClasses: true,
                handovers: true,
                gradedSubs: true,
              },
            },
          },
        });

        if (!target) return "missing" as const;

        const targetIsActiveAdmin =
          target.role === "ADMIN" &&
          target.approvalStatus === "APPROVED" &&
          target.isActive &&
          target.user.emailVerifiedAt !== null;

        const activeAdminCount = targetIsActiveAdmin
          ? await tx.profile.count({
              where: {
                role: "ADMIN",
                approvalStatus: "APPROVED",
                isActive: true,
                user: { is: { emailVerifiedAt: { not: null } } },
              },
            })
          : 0;

        if (
          !canChangeAdminAccess({
            actorProfileId: actor.profile.id,
            targetProfileId: target.id,
            targetIsActiveAdmin,
            targetWillRemainActiveAdmin: false,
            activeAdminCount,
          })
        ) {
          return "protected-admin" as const;
        }

        const hasTeachingHistory =
          target._count.tutorClasses +
            target._count.handovers +
            target._count.gradedSubs >
          0;

        if (hasTeachingHistory) {
          return "has-teaching-records" as const;
        }

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            action: "PROFILE_ADMINISTRATION_UPDATED",
            changes: {
              operation: "ACCOUNT_DELETED",
              deletedProfileId: target.id,
              deletedEmail: target.user.email,
              deletedRole: target.role,
            } as Prisma.InputJsonObject,
          },
        });

        await tx.user.delete({ where: { id: target.userId } });

        return { status: "deleted" as const, fullName: target.fullName };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    if (result === "missing") {
      return { status: "error", message: "That account was already removed." };
    }
    if (result === "protected-admin") {
      return {
        status: "error",
        message:
          "You cannot delete your own account or the last active administrator.",
      };
    }
    if (result === "has-teaching-records") {
      return {
        status: "error",
        message:
          "This account has linked classes, handovers, or graded submissions. Set Account access to Disabled instead.",
      };
    }

    revalidatePath("/portal/admin");
    revalidatePath("/portal/admin/users");
    revalidatePath("/portal/admin/audit-logs");

    return {
      status: "success",
      message: `Account for ${result.fullName} was permanently deleted.`,
    };
  } catch {
    return {
      status: "error",
      message:
        "Could not delete account. Set Account access to Disabled if records are attached.",
    };
  }
}
