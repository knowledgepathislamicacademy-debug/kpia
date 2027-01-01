"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { parentStudentLinkSchema } from "@/validations/programmes";

export interface ParentLinkActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

export async function linkParentStudentAction(
  _previous: ParentLinkActionState,
  formData: FormData,
): Promise<ParentLinkActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["PARENT", "ADMIN"],
    "My children",
  );

  const parsed = parentStudentLinkSchema.safeParse({
    parentProfileId: formData.get("parentProfileId") ?? "",
    studentEmail: formData.get("studentEmail"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Enter a valid student email address.",
    };
  }

  const targetParentId =
    actor.profile.role === "ADMIN" && parsed.data.parentProfileId
      ? parsed.data.parentProfileId
      : actor.profile.id;

  if (actor.profile.role === "PARENT" && targetParentId !== actor.profile.id) {
    return {
      status: "error",
      message: "You can only link children to your own parent account.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const parent = await tx.profile.findUnique({
        where: { id: targetParentId },
        select: { id: true, role: true, isActive: true, approvalStatus: true },
      });

      if (!parent || parent.role !== "PARENT" || !parent.isActive) {
        return "invalid-parent" as const;
      }

      const studentUser = await tx.user.findUnique({
        where: { email: parsed.data.studentEmail },
        select: {
          emailVerifiedAt: true,
          profile: {
            select: {
              id: true,
              fullName: true,
              role: true,
              isActive: true,
            },
          },
        },
      });

      const student = studentUser?.profile;
      if (
        !student ||
        student.role !== "STUDENT" ||
        !student.isActive ||
        !studentUser.emailVerifiedAt
      ) {
        return "student-not-found" as const;
      }

      if (student.id === parent.id) {
        return "self-link" as const;
      }

      const existing = await tx.parentStudent.findUnique({
        where: {
          parentId_studentId: {
            parentId: parent.id,
            studentId: student.id,
          },
        },
        select: { id: true },
      });

      if (existing) {
        return "already-linked" as const;
      }

      await tx.parentStudent.create({
        data: {
          parentId: parent.id,
          studentId: student.id,
        },
      });

      if (actor.profile.role === "ADMIN") {
        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: student.id,
            action: "PARENT_STUDENT_LINKED",
            changes: {
              parentId: parent.id,
              studentId: student.id,
              operation: "LINKED",
            } as Prisma.InputJsonObject,
          },
        });
      }

      return { status: "linked" as const, studentName: student.fullName };
    });

    if (result === "invalid-parent") {
      return {
        status: "error",
        message: "Parent account could not be verified.",
      };
    }
    if (result === "student-not-found") {
      return {
        status: "error",
        message:
          "No active, email-verified student account was found with that email address.",
      };
    }
    if (result === "self-link") {
      return {
        status: "error",
        message: "You cannot link an account to itself.",
      };
    }
    if (result === "already-linked") {
      return {
        status: "success",
        message: "This student is already linked to the parent account.",
      };
    }

    revalidatePath("/portal/parent");
    revalidatePath("/portal/parent/children");
    revalidatePath("/portal/parent/programmes");
    revalidatePath("/portal/student");
    if (actor.profile.role === "ADMIN") {
      revalidatePath("/portal/admin/audit-logs");
    }

    return {
      status: "success",
      message: `${result.studentName} has been linked to your family workspace.`,
    };
  } catch {
    return {
      status: "error",
      message: "Could not link student account right now. Please try again.",
    };
  }
}

export async function unlinkParentStudentAction(
  _previous: ParentLinkActionState,
  formData: FormData,
): Promise<ParentLinkActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["PARENT", "ADMIN"],
    "My children",
  );
  const linkId = String(formData.get("linkId") ?? "").trim();
  if (!linkId) {
    return { status: "error", message: "Invalid link reference." };
  }

  try {
    const link = await prisma.parentStudent.findUnique({
      where: { id: linkId },
      select: { id: true, parentId: true, studentId: true },
    });

    if (!link) {
      return { status: "error", message: "Link record was not found." };
    }

    if (actor.profile.role === "PARENT" && link.parentId !== actor.profile.id) {
      return {
        status: "error",
        message: "You can only manage links on your own parent account.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.parentStudent.delete({ where: { id: link.id } });

      if (actor.profile.role === "ADMIN") {
        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: link.studentId,
            action: "PARENT_STUDENT_LINKED",
            changes: {
              linkId: link.id,
              parentId: link.parentId,
              studentId: link.studentId,
              operation: "UNLINKED",
            } as Prisma.InputJsonObject,
          },
        });
      }
    });

    revalidatePath("/portal/parent");
    revalidatePath("/portal/parent/children");
    revalidatePath("/portal/parent/programmes");
    revalidatePath("/portal/student");
    revalidatePath("/portal/admin/students");
    if (actor.profile.role === "ADMIN") {
      revalidatePath("/portal/admin/audit-logs");
    }

    return {
      status: "success",
      message: "Student link removed from your family workspace.",
    };
  } catch {
    return {
      status: "error",
      message: "Could not remove link right now. Please retry.",
    };
  }
}
