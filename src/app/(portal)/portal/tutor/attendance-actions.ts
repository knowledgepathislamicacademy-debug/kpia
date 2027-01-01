"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  adminCorrectAttendanceSchema,
  markAttendanceSchema,
  parseCanonicalSessionDate,
} from "@/lib/attendance/validation";

export interface AttendanceActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

function revalidateAttendanceViews() {
  revalidatePath("/portal/tutor");
  revalidatePath("/portal/tutor/attendance");
  revalidatePath("/portal/tutor/classes");
  revalidatePath("/portal/admin/attendance");
  revalidatePath("/portal/admin/audit-logs");
  revalidatePath("/portal/student");
  revalidatePath("/portal/student/attendance");
  revalidatePath("/portal/parent");
  revalidatePath("/portal/parent/children");
  revalidatePath("/portal/parent/attendance");
}

function normalizeNotes(raw?: string | null): string | null {
  const trimmed = (raw ?? "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseSessionDateSafe(
  rawDate: string,
): { ok: true; date: Date } | { ok: false; message: string } {
  try {
    return { ok: true, date: parseCanonicalSessionDate(rawDate) };
  } catch {
    return { ok: false, message: "Invalid session date." };
  }
}

export async function markTutorAttendanceAction(
  _previous: AttendanceActionState,
  formData: FormData,
): Promise<AttendanceActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Attendance",
  );

  const parsed = markAttendanceSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    studentId: formData.get("studentId"),
    sessionDate: formData.get("sessionDate"),
    status: formData.get("status"),
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid attendance entry.",
    };
  }

  const parsedDate = parseSessionDateSafe(parsed.data.sessionDate);
  if (!parsedDate.ok) {
    return { status: "error", message: parsedDate.message };
  }

  const notes = normalizeNotes(parsed.data.notes);

  try {
    const classGroup = await prisma.classGroup.findUnique({
      where: { id: parsed.data.classGroupId },
      select: {
        id: true,
        title: true,
        tutorId: true,
        isActive: true,
        tutorAssignments: {
          where: { isActive: true },
          select: { tutorId: true },
        },
      },
    });

    if (!classGroup || !classGroup.isActive) {
      return { status: "error", message: "Cohort is inactive or missing." };
    }

    if (actor.profile.role === "TUTOR") {
      if (actor.profile.approvalStatus !== "APPROVED") {
        return {
          status: "error",
          message: "Your tutor profile must be approved to mark attendance.",
        };
      }

      const isAssigned =
        classGroup.tutorId === actor.profile.id ||
        classGroup.tutorAssignments.some((a) => a.tutorId === actor.profile.id);

      if (!isAssigned) {
        return {
          status: "error",
          message: "You can only mark attendance for classes assigned to you.",
        };
      }
    }

    const activeEnrollment = await prisma.enrollment.findFirst({
      where: {
        classGroupId: classGroup.id,
        studentId: parsed.data.studentId,
        status: "ACTIVE",
      },
      select: { id: true },
    });

    if (!activeEnrollment) {
      return {
        status: "error",
        message: "Student does not have an active enrollment in this cohort.",
      };
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.attendance.findUnique({
          where: {
            classGroupId_studentId_sessionDate: {
              classGroupId: classGroup.id,
              studentId: parsed.data.studentId,
              sessionDate: parsedDate.date,
            },
          },
          select: { id: true, status: true, notes: true },
        });

        if (
          existing &&
          existing.status === parsed.data.status &&
          (existing.notes ?? null) === notes
        ) {
          return "unchanged" as const;
        }

        await tx.attendance.upsert({
          where: {
            classGroupId_studentId_sessionDate: {
              classGroupId: classGroup.id,
              studentId: parsed.data.studentId,
              sessionDate: parsedDate.date,
            },
          },
          create: {
            classGroupId: classGroup.id,
            studentId: parsed.data.studentId,
            sessionDate: parsedDate.date,
            status: parsed.data.status,
            notes,
          },
          update: {
            status: parsed.data.status,
            notes,
          },
        });

        return "saved" as const;
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    if (result === "unchanged") {
      return {
        status: "success",
        message: `No changes for ${parsed.data.sessionDate}.`,
      };
    }

    revalidateAttendanceViews();
    return {
      status: "success",
      message: `Saved ${parsed.data.status.toLowerCase()} for ${parsed.data.sessionDate}.`,
    };
  } catch (err) {
    console.error("[markTutorAttendanceAction] failed:", err);
    return {
      status: "error",
      message: "Could not save attendance right now. Please retry.",
    };
  }
}

export async function adminCorrectAttendanceAction(
  _previous: AttendanceActionState,
  formData: FormData,
): Promise<AttendanceActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Attendance");

  const parsed = adminCorrectAttendanceSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    studentId: formData.get("studentId"),
    sessionDate: formData.get("sessionDate"),
    status: formData.get("status"),
    notes: formData.get("notes") ?? "",
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid correction details.",
    };
  }

  const parsedDate = parseSessionDateSafe(parsed.data.sessionDate);
  if (!parsedDate.ok) {
    return { status: "error", message: parsedDate.message };
  }

  const notes = normalizeNotes(parsed.data.notes);
  const reason = parsed.data.reason.trim();

  try {
    const [classGroup, student] = await Promise.all([
      prisma.classGroup.findUnique({
        where: { id: parsed.data.classGroupId },
        select: { id: true, title: true, tutorId: true },
      }),
      prisma.profile.findUnique({
        where: { id: parsed.data.studentId },
        select: { id: true, fullName: true },
      }),
    ]);

    if (!classGroup || !student) {
      return { status: "error", message: "Cohort or student was not found." };
    }

    const result = await prisma.$transaction(
      async (tx) => {
        // Read inside transaction so previousStatus/previousNotes stay accurate under concurrency
        const existing = await tx.attendance.findUnique({
          where: {
            classGroupId_studentId_sessionDate: {
              classGroupId: classGroup.id,
              studentId: student.id,
              sessionDate: parsedDate.date,
            },
          },
          select: { id: true, status: true, notes: true },
        });

        if (
          existing &&
          existing.status === parsed.data.status &&
          (existing.notes ?? null) === notes
        ) {
          return "unchanged" as const;
        }

        await tx.attendance.upsert({
          where: {
            classGroupId_studentId_sessionDate: {
              classGroupId: classGroup.id,
              studentId: student.id,
              sessionDate: parsedDate.date,
            },
          },
          create: {
            classGroupId: classGroup.id,
            studentId: student.id,
            sessionDate: parsedDate.date,
            status: parsed.data.status,
            notes,
          },
          update: {
            status: parsed.data.status,
            notes,
          },
        });

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: student.id,
            action: "PROFILE_ADMINISTRATION_UPDATED",
            changes: {
              event: "ATTENDANCE_CORRECTED",
              classGroupId: classGroup.id,
              classTitle: classGroup.title,
              studentName: student.fullName,
              sessionDate: parsed.data.sessionDate,
              previousStatus: existing?.status ?? null,
              newStatus: parsed.data.status,
              previousNotes: existing?.notes ?? null,
              newNotes: notes,
              reason,
            } as Prisma.InputJsonObject,
          },
        });

        return "updated" as const;
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    if (result === "unchanged") {
      return {
        status: "error",
        message: "No attendance changes detected for this session date.",
      };
    }

    revalidateAttendanceViews();
    return {
      status: "success",
      message: `Corrected attendance for ${student.fullName} (${parsed.data.sessionDate}) to ${parsed.data.status}.`,
    };
  } catch (err) {
    console.error("[adminCorrectAttendanceAction] failed:", err);
    return {
      status: "error",
      message: "Could not save attendance correction right now.",
    };
  }
}
