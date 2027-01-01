"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { sendRegistrationReceivedEmail } from "@/lib/email/resend";

const PHONE_REGEX = /^[+]?[\d\s()-]{7,32}$/;

const registrationPayloadSchema = z.object({
  programmeId: z.string().trim().min(1, "Please select a programme."),
  applicantName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  applicantEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(160, "Email address is too long."),
  applicantPhone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Enter a valid phone or WhatsApp number."),
  studentName: z
    .string()
    .trim()
    .min(2, "Student name must be at least 2 characters.")
    .max(120, "Student name is too long."),
  learningLevel: z
    .string()
    .trim()
    .max(80, "Learning level is too long.")
    .optional()
    .default(""),
  notes: z
    .string()
    .trim()
    .max(1500, "Notes must be 1500 characters or fewer.")
    .optional()
    .default(""),
  turnstileToken: z.string().trim().min(1, "Complete the security check."),
});

export type RegistrationPayload = z.infer<typeof registrationPayloadSchema>;

export interface PublicRegistrationState {
  status: "idle" | "success" | "duplicate" | "existing_account" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof RegistrationPayload, string[]>>;
}

async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export async function submitProgrammeRegistrationAction(
  payload: RegistrationPayload,
): Promise<PublicRegistrationState> {
  const parsed = registrationPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please review and complete all required fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const ip = await getClientIp();
  const turnstileOk = await verifyTurnstile({
    token: parsed.data.turnstileToken,
    expectedAction: "contact",
    remoteIp: ip,
  });

  if (!turnstileOk) {
    return {
      status: "error",
      message:
        "Security verification failed or expired. Please complete the check again.",
    };
  }

  if (!isApprovedAuthDatabaseConfigured()) {
    return {
      status: "error",
      message:
        "Registration is temporarily unavailable while the academy database is being configured.",
    };
  }

  const emailAllowed = await checkRateLimit(
    `prog-reg-email:${parsed.data.applicantEmail}`,
    6,
    60 * 60,
  );
  const ipAllowed = await checkRateLimit(`prog-reg-ip:${ip}`, 25, 60 * 60);
  if (!emailAllowed || !ipAllowed) {
    return {
      status: "error",
      message:
        "Too many registration requests were submitted recently. Please try again later.",
    };
  }

  try {
    const programme = await prisma.programme.findFirst({
      where: { id: parsed.data.programmeId, isActive: true },
      select: { id: true, title: true },
    });
    if (!programme) {
      return {
        status: "error",
        message: "Selected programme is unavailable.",
        fieldErrors: { programmeId: ["Choose an active programme."] },
      };
    }

    const matchingUser = await prisma.user.findUnique({
      where: { email: parsed.data.applicantEmail },
      select: {
        id: true,
        profile: { select: { id: true, role: true, isActive: true } },
      },
    });

    if (matchingUser) {
      return {
        status: "existing_account",
        message: `An account with ${parsed.data.applicantEmail} already exists. Please sign in to your portal to manage enrolments, or use a different email address.`,
        fieldErrors: {
          applicantEmail: ["This email is already registered."],
        },
      };
    }

    const normalizedStudent = parsed.data.studentName.trim().toLowerCase();
    const existing = await prisma.programmeRegistration.findFirst({
      where: {
        programmeId: programme.id,
        applicantEmail: parsed.data.applicantEmail,
        status: { in: ["PENDING_REVIEW", "APPROVED", "WAITLISTED"] },
      },
      select: { id: true, studentName: true, status: true },
    });

    if (
      existing &&
      existing.studentName.trim().toLowerCase() === normalizedStudent
    ) {
      return {
        status: "duplicate",
        message: `A registration for ${existing.studentName} in ${programme.title} is already recorded (${existing.status.replaceAll("_", " ").toLowerCase()}).`,
      };
    }

    await prisma.programmeRegistration.create({
      data: {
        programmeId: programme.id,
        applicantProfileId: null,
        studentProfileId: null,
        applicantName: parsed.data.applicantName,
        applicantEmail: parsed.data.applicantEmail,
        applicantPhone: parsed.data.applicantPhone,
        studentName: parsed.data.studentName,
        learningLevel: parsed.data.learningLevel || null,
        notes: parsed.data.notes || null,
        status: "PENDING_REVIEW",
        paymentState: "UNPAID",
      },
    });

    const emailResult = await sendRegistrationReceivedEmail({
      to: parsed.data.applicantEmail,
      applicantName: parsed.data.applicantName,
      studentName: parsed.data.studentName,
      programmeTitle: programme.title,
    });

    revalidatePath("/portal/admin/registrations");
    revalidatePath("/portal/admin");

    return {
      status: "success",
      message: emailResult.ok
        ? `Registration received by admin for ${parsed.data.studentName} in ${programme.title}. Our admissions team will communicate the next steps via email or WhatsApp.`
        : `Registration received by admin for ${parsed.data.studentName} in ${programme.title}. Our team will follow up via email or WhatsApp (automated receipt email could not be sent right now).`,
    };
  } catch {
    return {
      status: "error",
      message: "We could not record your registration right now. Please retry.",
    };
  }
}
