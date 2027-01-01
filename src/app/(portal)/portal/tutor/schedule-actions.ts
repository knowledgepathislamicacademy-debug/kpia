"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import {
  MAX_SCHEDULE_NOTE_LENGTH,
  SCHEDULE_DAYS,
  normalizeMeetingUrl,
  parseDurationInput,
  parseHhMmToMinutes,
  rangesOverlap,
} from "@/lib/schedules/meeting-url";
import {
  MATERIAL_ALLOWED_TYPES,
  MAX_MATERIAL_BYTES,
  buildMaterialObjectKey,
  createPresignedUploadUrl,
  deleteObjectFromR2,
  headObjectInR2,
  isMaterialKeySafe,
  isR2Configured,
} from "@/lib/storage/r2";

export interface ScheduleActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

const createSlotSchema = z.object({
  classGroupId: z.string().trim().min(1),
  dayOfWeek: z.enum(SCHEDULE_DAYS),
  startTime: z.string().trim().min(1),
  durationMinutes: z.coerce.number().int().min(15).max(360).default(60),
  studentId: z.string().trim().optional().or(z.literal("")),
  topicLabel: z.string().trim().max(120).optional().or(z.literal("")),
});

const materialPresignSchema = z.object({
  classGroupId: z.string().trim().min(1),
  scheduleSlotId: z.string().trim().nullable().optional(),
  title: z.string().trim().min(1).max(160),
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().min(1),
  sizeBytes: z.number().int().positive().max(MAX_MATERIAL_BYTES),
});

const finalizeMaterialSchema = z.object({
  classGroupId: z.string().trim().min(1),
  scheduleSlotId: z.string().trim().nullable().optional(),
  title: z.string().trim().min(1).max(160),
  storageKey: z.string().trim().min(1).max(300),
  mimeType: z.string().trim().min(1),
  sizeBytes: z.number().int().positive().max(MAX_MATERIAL_BYTES),
});

const deleteMaterialSchema = z.object({
  classGroupId: z.string().trim().min(1),
  materialId: z.string().trim().min(1),
});

type PortalActor = Awaited<ReturnType<typeof requireVerifiedPortalAccess>>;

function revalidatePortalSchedulePaths() {
  revalidatePath("/portal/tutor");
  revalidatePath("/portal/tutor/schedule");
  revalidatePath("/portal/tutor/classes");
  revalidatePath("/portal/tutor/students");
  revalidatePath("/portal/student");
  revalidatePath("/portal/student/classes");
  revalidatePath("/portal/student/schedule");
  revalidatePath("/portal/parent");
  revalidatePath("/portal/parent/children");
  revalidatePath("/portal/parent/schedule");
  revalidatePath("/portal/admin/classes");
}

async function authorizeClassGroup(
  actor: PortalActor,
  classGroupId: string,
  options?: { requireActive?: boolean },
) {
  const classGroup = await prisma.classGroup.findUnique({
    where: { id: classGroupId },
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

  if (!classGroup) {
    return { ok: false as const, message: "Class was not found." };
  }
  if (options?.requireActive && !classGroup.isActive) {
    return { ok: false as const, message: "Class not found or inactive." };
  }

  if (actor.profile.role === "TUTOR") {
    if (actor.profile.approvalStatus !== "APPROVED") {
      return {
        ok: false as const,
        message: "Your tutor profile must be approved before modifying schedules.",
      };
    }
    const isAssigned =
      classGroup.tutorId === actor.profile.id ||
      classGroup.tutorAssignments.some((a) => a.tutorId === actor.profile.id);

    if (!isAssigned) {
      return {
        ok: false as const,
        message: "You are not authorized to modify this class.",
      };
    }
  }

  return { ok: true as const, classGroup };
}

async function assertSlotBelongsToClass(
  classGroupId: string,
  scheduleSlotId?: string | null,
): Promise<string | null> {
  const trimmed = scheduleSlotId?.trim();
  if (!trimmed) return null;

  const slot = await prisma.classScheduleSlot.findFirst({
    where: { id: trimmed, classGroupId },
    select: { id: true },
  });
  if (!slot) {
    throw new Error("Selected schedule slot does not belong to this class.");
  }
  return slot.id;
}

export async function updateClassMeetingLinkAction(
  _previous: ScheduleActionState,
  formData: FormData,
): Promise<ScheduleActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Schedule",
  );

  const classGroupId = String(formData.get("classGroupId") ?? "").trim();
  const rawScheduleNote = String(formData.get("scheduleNote") ?? "").trim();
  const rawMeetingUrl = String(formData.get("meetingUrl") ?? "");

  if (!classGroupId) {
    return { status: "error", message: "Invalid class reference." };
  }

  if (rawScheduleNote.length > MAX_SCHEDULE_NOTE_LENGTH) {
    return {
      status: "error",
      message: `Schedule note must be ${MAX_SCHEDULE_NOTE_LENGTH} characters or fewer.`,
    };
  }

  const scheduleNote = rawScheduleNote || null;

  let meetingUrl: string | null;
  let durationMinutes: number | null;
  try {
    meetingUrl = normalizeMeetingUrl(rawMeetingUrl);
    durationMinutes = parseDurationInput(formData.get("durationMinutes"));
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Invalid schedule details.",
    };
  }

  try {
    const auth = await authorizeClassGroup(actor, classGroupId);
    if (!auth.ok) {
      return { status: "error", message: auth.message };
    }

    const existing = await prisma.classGroup.findUnique({
      where: { id: auth.classGroup.id },
      select: {
        id: true,
        title: true,
        tutorId: true,
        scheduleNote: true,
        durationMinutes: true,
        meetingUrl: true,
      },
    });

    if (!existing) {
      return { status: "error", message: "Class was not found." };
    }

    const hasAnyValue = Boolean(scheduleNote || durationMinutes || meetingUrl);
    const hasChanges =
      existing.scheduleNote !== scheduleNote ||
      existing.durationMinutes !== durationMinutes ||
      existing.meetingUrl !== meetingUrl;

    if (
      !hasAnyValue &&
      !existing.scheduleNote &&
      !existing.durationMinutes &&
      !existing.meetingUrl
    ) {
      return {
        status: "error",
        message:
          "Enter at least a schedule note, duration, or meeting URL before saving.",
      };
    }

    if (!hasChanges) {
      return { status: "error", message: "No schedule changes detected." };
    }

    await prisma.$transaction(
      async (tx) => {
        await tx.classGroup.update({
          where: { id: existing.id },
          data: { meetingUrl, durationMinutes, scheduleNote },
        });

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: existing.tutorId,
            action: "PROGRAMME_UPDATED",
            changes: {
              event: "CLASS_MEETING_LINK_UPDATED",
              classGroupId: existing.id,
              title: existing.title,
              hasMeetingUrl: Boolean(meetingUrl),
              durationMinutes,
              scheduleNote,
            } as Prisma.InputJsonObject,
          },
        });
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    revalidatePortalSchedulePaths();
    return {
      status: "success",
      message: `Schedule updated for "${existing.title}".`,
    };
  } catch (err) {
    console.error("[updateClassMeetingLinkAction] failed:", err);
    return {
      status: "error",
      message: "Could not save schedule right now. Please try again.",
    };
  }
}

export async function createScheduleSlotAction(
  _previous: ScheduleActionState,
  formData: FormData,
): Promise<ScheduleActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Schedule",
  );

  const parsed = createSlotSchema.safeParse({
    classGroupId: formData.get("classGroupId"),
    dayOfWeek: formData.get("dayOfWeek"),
    startTime: formData.get("startTime"),
    durationMinutes: formData.get("durationMinutes") ?? "60",
    studentId: formData.get("studentId") ?? "",
    topicLabel: formData.get("topicLabel") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid time slot.",
    };
  }

  let startMinutes: number;
  try {
    startMinutes = parseHhMmToMinutes(parsed.data.startTime);
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Invalid start time.",
    };
  }

  try {
    const auth = await authorizeClassGroup(actor, parsed.data.classGroupId, {
      requireActive: true,
    });
    if (!auth.ok) {
      return { status: "error", message: auth.message };
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingTutorSlots = await tx.classScheduleSlot.findMany({
        where: {
          tutorId: auth.classGroup.tutorId,
          dayOfWeek: parsed.data.dayOfWeek,
        },
        select: { id: true, startMinutes: true, durationMinutes: true },
      });

      const hasTutorConflict = existingTutorSlots.some((slot) =>
        rangesOverlap(
          startMinutes,
          parsed.data.durationMinutes,
          slot.startMinutes,
          slot.durationMinutes,
        ),
      );
      if (hasTutorConflict) return "tutor-conflict" as const;

      let studentWarning = false;
      const studentId = parsed.data.studentId || null;
      if (studentId) {
        const studentSlots = await tx.classScheduleSlot.findMany({
          where: { studentId, dayOfWeek: parsed.data.dayOfWeek },
          select: { startMinutes: true, durationMinutes: true },
        });
        studentWarning = studentSlots.some((slot) =>
          rangesOverlap(
            startMinutes,
            parsed.data.durationMinutes,
            slot.startMinutes,
            slot.durationMinutes,
          ),
        );
      }

      const slot = await tx.classScheduleSlot.create({
        data: {
          classGroupId: auth.classGroup.id,
          tutorId: auth.classGroup.tutorId,
          studentId,
          dayOfWeek: parsed.data.dayOfWeek,
          startMinutes,
          durationMinutes: parsed.data.durationMinutes,
          timezone: "Africa/Lagos",
          topicLabel: parsed.data.topicLabel || null,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: auth.classGroup.tutorId,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "SCHEDULE_SLOT_CREATED",
            slotId: slot.id,
            classGroupId: auth.classGroup.id,
            dayOfWeek: slot.dayOfWeek,
            startMinutes: slot.startMinutes,
            durationMinutes: slot.durationMinutes,
          } as Prisma.InputJsonObject,
        },
      });

      return { status: "ok" as const, studentWarning };
    });

    if (result === "tutor-conflict") {
      return {
        status: "error",
        message: "Overlapping slot detected for this tutor on the selected day.",
      };
    }

    revalidatePortalSchedulePaths();
    return {
      status: "success",
      message: result.studentWarning
        ? "Slot saved (warning: learner has another slot around this time)."
        : "Time slot saved.",
    };
  } catch (err) {
    console.error("[createScheduleSlotAction] failed:", err);
    return { status: "error", message: "Could not save time slot." };
  }
}

export async function createMaterialUploadUrlAction(params: {
  classGroupId: string;
  scheduleSlotId?: string | null;
  title: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<
  | { ok: true; uploadUrl: string; storageKey: string }
  | { ok: false; error: string }
> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Schedule",
  );
  if (!isR2Configured()) {
    return { ok: false, error: "Storage is not configured." };
  }

  const parsed = materialPresignSchema.safeParse(params);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid material metadata.",
    };
  }

  if (!MATERIAL_ALLOWED_TYPES.has(parsed.data.mimeType)) {
    return { ok: false, error: "Unsupported material file type." };
  }

  const auth = await authorizeClassGroup(actor, parsed.data.classGroupId);
  if (!auth.ok) {
    return { ok: false, error: auth.message };
  }

  try {
    await assertSlotBelongsToClass(
      auth.classGroup.id,
      parsed.data.scheduleSlotId,
    );
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid schedule slot.",
    };
  }

  const storageKey = buildMaterialObjectKey({
    classGroupId: auth.classGroup.id,
    fileName: parsed.data.fileName,
  });

  const uploadUrl = await createPresignedUploadUrl({
    key: storageKey,
    contentType: parsed.data.mimeType,
    expiresInSeconds: 180,
  });

  return { ok: true, uploadUrl, storageKey };
}

export async function finalizeMaterialAction(params: {
  classGroupId: string;
  scheduleSlotId?: string | null;
  title: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<ScheduleActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Schedule",
  );

  const parsed = finalizeMaterialSchema.safeParse(params);
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid material payload.",
    };
  }

  if (!MATERIAL_ALLOWED_TYPES.has(parsed.data.mimeType)) {
    return { status: "error", message: "Unsupported material file type." };
  }

  const auth = await authorizeClassGroup(actor, parsed.data.classGroupId);
  if (!auth.ok) {
    return { status: "error", message: auth.message };
  }

  const expectedPrefix = `materials/${auth.classGroup.id}/`;
  if (
    !parsed.data.storageKey.startsWith(expectedPrefix) ||
    !isMaterialKeySafe(parsed.data.storageKey)
  ) {
    return { status: "error", message: "Invalid material storage key." };
  }

  let validatedSlotId: string | null;
  try {
    validatedSlotId = await assertSlotBelongsToClass(
      auth.classGroup.id,
      parsed.data.scheduleSlotId,
    );
  } catch (err) {
    return {
      status: "error",
      message: err instanceof Error ? err.message : "Invalid schedule slot.",
    };
  }

  const head = await headObjectInR2(parsed.data.storageKey);
  if (!head.exists) {
    return {
      status: "error",
      message: "Uploaded file was not found in storage.",
    };
  }

  const verifiedSizeBytes =
    typeof head.contentLength === "number" && head.contentLength > 0
      ? head.contentLength
      : parsed.data.sizeBytes;

  if (verifiedSizeBytes > MAX_MATERIAL_BYTES) {
    await deleteObjectFromR2(parsed.data.storageKey).catch(() => {});
    return {
      status: "error",
      message: "Uploaded file exceeds the 25 MB limit.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const material = await tx.learningMaterial.create({
        data: {
          classGroupId: auth.classGroup.id,
          scheduleSlotId: validatedSlotId,
          uploadedById: actor.profile.id,
          title: parsed.data.title,
          storageKey: parsed.data.storageKey,
          mimeType: parsed.data.mimeType,
          sizeBytes: verifiedSizeBytes,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: auth.classGroup.tutorId,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "LEARNING_MATERIAL_UPLOADED",
            materialId: material.id,
            classGroupId: auth.classGroup.id,
            scheduleSlotId: material.scheduleSlotId,
            sizeBytes: material.sizeBytes,
          } as Prisma.InputJsonObject,
        },
      });
    });
  } catch (err) {
    await deleteObjectFromR2(parsed.data.storageKey).catch(() => {});
    console.error("[finalizeMaterialAction] failed:", err);
    return { status: "error", message: "Could not save material metadata." };
  }

  revalidatePortalSchedulePaths();
  return { status: "success", message: "Learning material attached." };
}

export async function deleteMaterialAction(input: {
  classGroupId: string;
  materialId: string;
}): Promise<ScheduleActionState> {
  const actor = await requireVerifiedPortalAccess(
    ["TUTOR", "ADMIN"],
    "Schedule",
  );

  const parsed = deleteMaterialSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Invalid material reference." };
  }

  const auth = await authorizeClassGroup(actor, parsed.data.classGroupId);
  if (!auth.ok) {
    return { status: "error", message: auth.message };
  }

  const material = await prisma.learningMaterial.findFirst({
    where: {
      id: parsed.data.materialId,
      classGroupId: auth.classGroup.id,
    },
    select: {
      id: true,
      title: true,
      storageKey: true,
      sizeBytes: true,
    },
  });

  if (!material) {
    return { status: "error", message: "Material not found." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.learningMaterial.delete({ where: { id: material.id } });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: auth.classGroup.tutorId,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "LEARNING_MATERIAL_DELETED",
            materialId: material.id,
            classGroupId: auth.classGroup.id,
            sizeBytes: material.sizeBytes,
          } as Prisma.InputJsonObject,
        },
      });
    });
  } catch (err) {
    console.error("[deleteMaterialAction] DB delete failed:", err);
    return {
      status: "error",
      message: "Could not delete material right now. Please try again.",
    };
  }

  // Delete R2 object outside DB transaction; log if cleanup needs retry
  if (isR2Configured() && material.storageKey) {
    try {
      await deleteObjectFromR2(material.storageKey);
    } catch (err) {
      console.error("[deleteMaterialAction] R2 cleanup failed:", {
        materialId: material.id,
        storageKey: material.storageKey,
        err,
      });
    }
  }

  revalidatePortalSchedulePaths();
  return {
    status: "success",
    message: `"${material.title}" deleted and storage freed.`,
  };
}
