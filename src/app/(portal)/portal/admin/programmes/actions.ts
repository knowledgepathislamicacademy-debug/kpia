"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { seedDefaultProgrammes } from "@/lib/programmes/catalog";
import { programmeUpsertSchema } from "@/validations/programmes";

export interface ProgrammeActionState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
}

function revalidateProgrammePaths() {
  revalidatePath("/");
  revalidatePath("/programmes");
  revalidatePath("/contact");
  revalidatePath("/portal/admin");
  revalidatePath("/portal/admin/programmes");
  revalidatePath("/portal/admin/audit-logs");
  revalidatePath("/portal/parent/programmes");
}

function getPrismaErrorCode(err: unknown): string | undefined {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    return err.code;
  }
  return undefined;
}

export async function upsertProgrammeAction(
  _previous: ProgrammeActionState,
  formData: FormData,
): Promise<ProgrammeActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Programmes");

  const parsed = programmeUpsertSchema.safeParse({
    id: formData.get("id") ?? "",
    slug: formData.get("slug") ?? "",
    title: formData.get("title") ?? "",
    arabicTitle: formData.get("arabicTitle") ?? "",
    category: formData.get("category") ?? "",
    summary: formData.get("summary") ?? "",
    outcomes: formData.get("outcomes") ?? "",
    eligibility: formData.get("eligibility") ?? "",
    scheduleSummary: formData.get("scheduleSummary") ?? "",
    feeMinor: formData.get("feeMinor") ?? "",
    currency: formData.get("currency") ?? "NGN",
    capacity: formData.get("capacity") ?? "",
    sortOrder: formData.get("sortOrder") ?? "0",
    isSeasonal: formData.get("isSeasonal") ?? "false",
    isActive: formData.get("isActive") ?? "true",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Please review the programme fields and try again.",
      fieldErrors,
    };
  }

  const targetId = parsed.data.id || undefined;
  const data = {
    slug: parsed.data.slug,
    title: parsed.data.title,
    arabicTitle: parsed.data.arabicTitle || null,
    category: parsed.data.category,
    summary: parsed.data.summary || null,
    outcomes: parsed.data.outcomes || null,
    eligibility: parsed.data.eligibility || null,
    scheduleSummary: parsed.data.scheduleSummary || null,
    feeMinor: parsed.data.feeMinor,
    currency: parsed.data.currency,
    capacity: parsed.data.capacity,
    sortOrder: parsed.data.sortOrder,
    isSeasonal: parsed.data.isSeasonal,
    isActive: parsed.data.isActive,
  };

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const existingBySlug = await tx.programme.findUnique({
        where: { slug: data.slug },
        select: { id: true },
      });

      if (targetId) {
        const existingTarget = await tx.programme.findUnique({
          where: { id: targetId },
          select: { id: true },
        });
        if (!existingTarget) {
          return "missing-target" as const;
        }
        if (existingBySlug && existingBySlug.id !== targetId) {
          return "slug-conflict" as const;
        }

        await tx.programme.update({
          where: { id: targetId },
          data,
        });
      } else {
        if (existingBySlug) {
          return "slug-conflict" as const;
        }

        await tx.programme.create({
          data,
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            operation: targetId ? "UPDATED" : "CREATED",
            slug: data.slug,
            title: data.title,
            category: data.category,
            isActive: data.isActive,
            isSeasonal: data.isSeasonal,
          } as Prisma.InputJsonObject,
        },
      });

      return targetId ? ("updated" as const) : ("created" as const);
    });

    if (outcome === "missing-target") {
      return {
        status: "error",
        message: "The programme you tried to edit no longer exists.",
      };
    }

    if (outcome === "slug-conflict") {
      return {
        status: "error",
        message:
          "Another programme already uses that slug. Choose a unique slug.",
        fieldErrors: { slug: "Slug is already in use." },
      };
    }

    revalidateProgrammePaths();

    return {
      status: "success",
      message:
        outcome === "updated"
          ? `Programme "${data.title}" updated.`
          : `Programme "${data.title}" created and published.`,
    };
  } catch (err) {
    const code = getPrismaErrorCode(err);
    if (code === "P2002") {
      return {
        status: "error",
        message: "A programme with this slug already exists.",
        fieldErrors: { slug: "Slug must be unique." },
      };
    }
    if (code === "P2025") {
      return {
        status: "error",
        message: "Programme record was not found.",
      };
    }
    console.error("[upsertProgrammeAction] failed:", err);
    return {
      status: "error",
      message: "Could not save programme right now. Please try again.",
    };
  }
}

export async function toggleProgrammeActiveAction(
  _previous: ProgrammeActionState,
  formData: FormData,
): Promise<ProgrammeActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Programmes");
  const programmeId = String(formData.get("programmeId") ?? "").trim();
  const nextActive = formData.get("nextActive") === "true";

  if (!programmeId) {
    return { status: "error", message: "Invalid programme reference." };
  }

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.programme.findUnique({
        where: { id: programmeId },
        select: { id: true, slug: true, title: true, isActive: true },
      });
      if (!existing) return null;

      await tx.programme.update({
        where: { id: existing.id },
        data: { isActive: nextActive },
      });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            operation: nextActive ? "ACTIVATED" : "DEACTIVATED",
            slug: existing.slug,
            title: existing.title,
            isActive: nextActive,
          } as Prisma.InputJsonObject,
        },
      });

      return existing;
    });

    if (!updated) {
      return { status: "error", message: "Programme not found." };
    }

    revalidateProgrammePaths();
    return {
      status: "success",
      message: `${updated.title} is now ${nextActive ? "active" : "inactive"}.`,
    };
  } catch (err) {
    console.error("[toggleProgrammeActiveAction] failed:", err);
    return {
      status: "error",
      message: "Could not update programme visibility. Please retry.",
    };
  }
}

export async function deleteProgrammeAction(
  _previous: ProgrammeActionState,
  formData: FormData,
): Promise<ProgrammeActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Programmes");
  const programmeId = String(formData.get("programmeId") ?? "").trim();

  if (!programmeId) {
    return { status: "error", message: "Invalid programme reference." };
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const target = await tx.programme.findUnique({
        where: { id: programmeId },
        select: {
          id: true,
          slug: true,
          title: true,
          _count: {
            select: {
              registrations: true,
              enrollments: true,
              classes: true,
            },
          },
        },
      });

      if (!target) return "missing" as const;

      const linkedCount =
        target._count.registrations +
        target._count.enrollments +
        target._count.classes;

      if (linkedCount > 0) {
        return "in-use" as const;
      }

      await tx.programme.delete({ where: { id: target.id } });

      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            operation: "DELETED",
            slug: target.slug,
            title: target.title,
          } as Prisma.InputJsonObject,
        },
      });

      return { status: "deleted" as const, title: target.title };
    });

    if (outcome === "missing") {
      return { status: "error", message: "Programme was already removed." };
    }

    if (outcome === "in-use") {
      return {
        status: "error",
        message:
          "Cannot delete a programme that has registrations, enrollments, or classes. Set its status to Inactive instead.",
      };
    }

    revalidateProgrammePaths();
    return {
      status: "success",
      message: `Programme "${outcome.title}" deleted.`,
    };
  } catch (err) {
    const code = getPrismaErrorCode(err);
    if (code === "P2003") {
      return {
        status: "error",
        message:
          "Cannot delete this programme because linked records exist. Set it to Inactive instead.",
      };
    }
    console.error("[deleteProgrammeAction] failed:", err);
    return {
      status: "error",
      message: "Could not delete programme. Please try again.",
    };
  }
}

export async function seedDefaultProgrammesAction(
  _previous: ProgrammeActionState,
): Promise<ProgrammeActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Programmes");
  try {
    const count = await prisma.$transaction(async (tx) => {
      const synced = await seedDefaultProgrammes();
      await tx.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            operation: "SEEDED_DEFAULTS",
            syncedCount: synced,
          } as Prisma.InputJsonObject,
        },
      });
      return synced;
    });

    revalidateProgrammePaths();
    return {
      status: "success",
      message: `Synced ${count} default academy programmes.`,
    };
  } catch (err) {
    console.error("[seedDefaultProgrammesAction] failed:", err);
    return {
      status: "error",
      message: "Could not sync default programmes.",
    };
  }
}
