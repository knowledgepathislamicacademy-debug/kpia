"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  learnerBundleFeeSchema,
  registrationReviewSchema,
} from "@/validations/programmes";
import { sendOnboardingInviteEmail } from "@/lib/email/resend";

export interface RegistrationActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

function revalidateRegistrationViews() {
  revalidatePath("/portal/admin");
  revalidatePath("/portal/admin/registrations");
  revalidatePath("/portal/admin/audit-logs");
  revalidatePath("/portal/student");
  revalidatePath("/portal/parent");
  revalidatePath("/portal/parent/programmes");
  revalidatePath("/portal/parent/children");
  revalidatePath("/portal/parent/notifications");
  revalidatePath("/portal/parent/payments");
}

export async function reviewRegistrationAction(
  _previous: RegistrationActionState,
  formData: FormData,
): Promise<RegistrationActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Registrations");

  const parsed = registrationReviewSchema.safeParse({
    registrationId: formData.get("registrationId"),
    status: formData.get("status"),
    reviewNote: formData.get("reviewNote") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Invalid review selection. Refresh and try again.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const reg = await tx.programmeRegistration.findUnique({
        where: { id: parsed.data.registrationId },
        select: {
          id: true,
          programmeId: true,
          studentProfileId: true,
          applicantEmail: true,
          studentName: true,
          programme: { select: { title: true } },
        },
      });

      if (!reg) return "missing" as const;

      let resolvedStudentId = reg.studentProfileId;
      if (!resolvedStudentId && parsed.data.status === "APPROVED") {
        const matchingStudent = await tx.user.findUnique({
          where: { email: reg.applicantEmail.toLowerCase() },
          select: {
            profile: { select: { id: true, role: true, isActive: true } },
          },
        });
        if (
          matchingStudent?.profile &&
          matchingStudent.profile.role === "STUDENT" &&
          matchingStudent.profile.isActive
        ) {
          resolvedStudentId = matchingStudent.profile.id;
        }
      }

      const normalizedNote = parsed.data.reviewNote || null;

      await tx.programmeRegistration.update({
        where: { id: reg.id },
        data: {
          studentProfileId: resolvedStudentId,
          status: parsed.data.status,
          reviewNote: normalizedNote,
          reviewedById: actor.profile.id,
          reviewedAt: new Date(),
        },
      });

      if (parsed.data.status === "APPROVED" && resolvedStudentId) {
        await tx.enrollment.upsert({
          where: {
            studentId_programmeId: {
              studentId: resolvedStudentId,
              programmeId: reg.programmeId,
            },
          },
          update: { status: "PENDING_PLACEMENT" },
          create: {
            studentId: resolvedStudentId,
            programmeId: reg.programmeId,
            status: "PENDING_PLACEMENT",
          },
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: resolvedStudentId ?? undefined,
          action: "REGISTRATION_REVIEWED",
          changes: {
            type: "PROGRAMME_APPROVAL",
            registrationId: reg.id,
            studentName: reg.studentName,
            programmeTitle: reg.programme.title,
            status: parsed.data.status,
            reviewNote: normalizedNote,
          } as Prisma.InputJsonObject,
        },
      });

      return "updated" as const;
    });

    if (result === "missing") {
      return { status: "error", message: "Registration record was not found." };
    }

    revalidateRegistrationViews();
    return {
      status: "success",
      message: "Programme review status updated.",
    };
  } catch {
    return {
      status: "error",
      message: "Could not update registration. Please retry.",
    };
  }
}

export async function updateLearnerBundleFeeAction(
  _previous: RegistrationActionState,
  formData: FormData,
): Promise<RegistrationActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Registrations");

  const parsed = learnerBundleFeeSchema.safeParse({
    studentName: formData.get("studentName"),
    applicantEmail: formData.get("applicantEmail"),
    studentProfileId: formData.get("studentProfileId") ?? "",
    applicantProfileId: formData.get("applicantProfileId") ?? "",
    amountNaira: formData.get("amountNaira"),
    paymentState: formData.get("paymentState"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Invalid bundle fee or payment selection.",
    };
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const learnerRegs = await tx.programmeRegistration.findMany({
        where: {
          applicantEmail: parsed.data.applicantEmail,
          studentName: parsed.data.studentName,
          status: { not: "CANCELLED" },
        },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          applicantProfileId: true,
          studentProfileId: true,
          programme: { select: { title: true, currency: true } },
        },
      });

      if (learnerRegs.length === 0) return "missing" as const;

      // Sync overall payment state across all non-cancelled programmes for this learner
      await tx.programmeRegistration.updateMany({
        where: { id: { in: learnerRegs.map((r) => r.id) } },
        data: {
          paymentState: parsed.data.paymentState,
          reviewedById: actor.profile.id,
          reviewedAt: new Date(),
        },
      });

      const studentProfileId =
        parsed.data.studentProfileId ||
        learnerRegs.find((r) => r.studentProfileId)?.studentProfileId ||
        null;
      let billableProfileId =
        parsed.data.applicantProfileId ||
        learnerRegs.find((r) => r.applicantProfileId)?.applicantProfileId ||
        null;

      if (!billableProfileId && studentProfileId) {
        const parentLink = await tx.parentStudent.findFirst({
          where: { studentId: studentProfileId },
          select: { parentId: true },
        });
        billableProfileId = parentLink?.parentId ?? studentProfileId;
      }

      const subjectTitles = Array.from(
        new Set(learnerRegs.map((r) => r.programme.title)),
      );
      const currency = learnerRegs[0]?.programme.currency || "NGN";
      const description = `Bundle (${subjectTitles.join(", ")}) — ${parsed.data.studentName}`;
      const invoiceStatus =
        parsed.data.paymentState === "PAID" ||
        parsed.data.paymentState === "WAIVED"
          ? "PAID"
          : "PENDING";

      let priceChanged = false;
      let previousAmountMinor: number | null = null;

      if (billableProfileId) {
        const existingInvoice = await tx.invoice.findFirst({
          where: {
            userId: billableProfileId,
            description: { contains: `— ${parsed.data.studentName}` },
          },
          orderBy: { createdAt: "desc" },
        });

        if (existingInvoice) {
          previousAmountMinor = existingInvoice.amountMinor;
          priceChanged =
            existingInvoice.amountMinor !== parsed.data.amountNaira;
          await tx.invoice.update({
            where: { id: existingInvoice.id },
            data: {
              amountMinor: parsed.data.amountNaira,
              currency,
              description,
              status: invoiceStatus,
              paidAt:
                invoiceStatus === "PAID"
                  ? (existingInvoice.paidAt ?? new Date())
                  : null,
            },
          });
        } else {
          priceChanged = true;
          await tx.invoice.create({
            data: {
              userId: billableProfileId,
              amountMinor: parsed.data.amountNaira,
              currency,
              description,
              status: invoiceStatus,
              dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              paidAt: invoiceStatus === "PAID" ? new Date() : null,
            },
          });
        }
      }

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: billableProfileId ?? studentProfileId ?? undefined,
          action: "REGISTRATION_REVIEWED",
          changes: {
            type: "BUNDLE_FEE_UPDATED",
            studentName: parsed.data.studentName,
            applicantEmail: parsed.data.applicantEmail,
            subjects: subjectTitles,
            previousAmountMinor,
            amountMinor: parsed.data.amountNaira,
            currency,
            paymentState: parsed.data.paymentState,
            priceChanged,
          } as Prisma.InputJsonObject,
        },
      });

      return { status: "updated" as const, priceChanged };
    });

    if (outcome === "missing") {
      return {
        status: "error",
        message: "No active registrations found for this learner.",
      };
    }

    revalidateRegistrationViews();
    return {
      status: "success",
      message: outcome.priceChanged
        ? "Overall bundle fee updated and parent notified."
        : "Bundle payment status updated.",
    };
  } catch {
    return {
      status: "error",
      message: "Could not save overall bundle fee. Please retry.",
    };
  }
}





export async function sendOnboardingEmailAction(
  _previous: RegistrationActionState,
  formData: FormData,
): Promise<RegistrationActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Registrations");

  const applicantEmail = String(formData.get("applicantEmail") ?? "")
    .trim()
    .toLowerCase();
  const applicantName = String(formData.get("applicantName") ?? "").trim();
  const studentName = String(formData.get("studentName") ?? "").trim();

  if (!applicantEmail || !studentName) {
    return {
      status: "error",
      message: "Missing applicant email or learner name.",
    };
  }

  const regs = await prisma.programmeRegistration.findMany({
    where: {
      applicantEmail,
      studentName,
      status: { not: "CANCELLED" },
    },
    select: {
      id: true,
      applicantProfileId: true,
      studentProfileId: true,
      programme: { select: { title: true } },
    },
  });

  if (regs.length === 0) {
    return {
      status: "error",
      message: "No active registration found for this learner.",
    };
  }

  const programmeTitles = Array.from(
    new Set(regs.map((r) => r.programme.title)),
  );

  const sent = await sendOnboardingInviteEmail({
    to: applicantEmail,
    applicantName: applicantName || studentName,
    studentName,
    programmeTitles,
  });

  if (!sent.ok) {
    return {
      status: "error",
      message: sent.error ?? "Could not send onboarding email.",
    };
  }

  const targetProfileId =
    regs.find((r) => r.applicantProfileId)?.applicantProfileId ??
    regs.find((r) => r.studentProfileId)?.studentProfileId ??
    undefined;

  await prisma.adminAuditLog.create({
    data: {
      actorProfileId: actor.profile.id,
      targetProfileId,
      action: "REGISTRATION_REVIEWED",
      changes: {
        type: "ONBOARDING_EMAIL_SENT",
        applicantEmail,
        studentName,
        programmeTitles,
        sentAt: new Date().toISOString(),
      } as Prisma.InputJsonObject,
    },
  });

  revalidateRegistrationViews();

  return {
    status: "success",
    message: `Onboarding email with portal link sent to ${applicantEmail}.`,
  };
}
