"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireVerifiedPortalAccess } from "@/lib/auth/session";
import { upsertAcademyBankAccount } from "@/lib/payments/bank-details";

export interface BankAccountActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

export interface PaymentSettingsActionState {
  status: "idle" | "success" | "error";
  message?: string;
}




const bankAccountSchema = z.object({
  bankName: z.string().trim().min(2, "Bank name is required.").max(120),
  accountName: z
    .string()
    .trim()
    .min(2, "Account name is required.")
    .max(160),
  accountNumber: z
    .string()
    .trim()
    .min(6, "Account number must be at least 6 digits.")
    .max(32),
  instructions: z
    .string()
    .trim()
    .max(500, "Instructions must be 500 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export async function saveAcademyBankAccountAction(
  _previous: BankAccountActionState,
  formData: FormData,
): Promise<BankAccountActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Settings");

  const parsed = bankAccountSchema.safeParse({
    bankName: formData.get("bankName"),
    accountName: formData.get("accountName"),
    accountNumber: formData.get("accountNumber"),
    instructions: formData.get("instructions"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid bank details.",
    };
  }

  try {
    const saved = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.academyBankAccount.findFirst({
          orderBy: { updatedAt: "desc" },
          select: { id: true },
        });

        const account = existing
          ? await tx.academyBankAccount.update({
              where: { id: existing.id },
              data: {
                bankName: parsed.data.bankName,
                accountName: parsed.data.accountName,
                accountNumber: parsed.data.accountNumber,
                instructions: parsed.data.instructions || null,
                isActive: true,
                updatedById: actor.profile.id,
              },
            })
          : await tx.academyBankAccount.create({
              data: {
                bankName: parsed.data.bankName,
                accountName: parsed.data.accountName,
                accountNumber: parsed.data.accountNumber,
                instructions: parsed.data.instructions || null,
                isActive: true,
                updatedById: actor.profile.id,
              },
            });

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: actor.profile.id,
            action: "PROGRAMME_UPDATED",
            changes: {
              event: "ACADEMY_BANK_ACCOUNT_UPDATED",
              bankAccountId: account.id,
              bankName: account.bankName,
              accountName: account.accountName,
              accountNumberLast4: account.accountNumber.slice(-4),
            } as Prisma.InputJsonObject,
          },
        });

        return account;
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    revalidatePath("/portal/admin/settings");
    revalidatePath("/portal/admin/payments");
    revalidatePath("/portal/parent/payments");

    return {
      status: "success",
      message: `Saved ${saved.bankName} account details.`,
    };
  } catch (err) {
    console.error("[saveAcademyBankAccountAction] failed:", err);
    return {
      status: "error",
      message: "Could not save bank account details right now.",
    };
  }
}

export async function savePaymentSettingsAction(
  _previous: PaymentSettingsActionState,
  formData: FormData,
): Promise<PaymentSettingsActionState> {
  const actor = await requireVerifiedPortalAccess(["ADMIN"], "Settings");

  const paystackEnabled = formData.get("paystackEnabled") === "on";
  const flutterwaveEnabled = formData.get("flutterwaveEnabled") === "on";
  const manualBankEnabled = formData.get("manualBankEnabled") === "on";

  if (!paystackEnabled && !flutterwaveEnabled && !manualBankEnabled) {
    return {
      status: "error",
      message: "Keep at least one payment method enabled.",
    };
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        const existing = await tx.academyPaymentSettings.findFirst({
          orderBy: { updatedAt: "desc" },
          select: { id: true },
        });

        const settings = existing
          ? await tx.academyPaymentSettings.update({
              where: { id: existing.id },
              data: {
                paystackEnabled,
                flutterwaveEnabled,
                manualBankEnabled,
                updatedById: actor.profile.id,
              },
            })
          : await tx.academyPaymentSettings.create({
              data: {
                paystackEnabled,
                flutterwaveEnabled,
                manualBankEnabled,
                updatedById: actor.profile.id,
              },
            });

        await tx.adminAuditLog.create({
          data: {
            actorProfileId: actor.profile.id,
            targetProfileId: actor.profile.id,
            action: "PROGRAMME_UPDATED",
            changes: {
              event: "ACADEMY_PAYMENT_SETTINGS_UPDATED",
              paymentSettingsId: settings.id,
              paystackEnabled,
              flutterwaveEnabled,
              manualBankEnabled,
            } as Prisma.InputJsonObject,
          },
        });
      },
      { maxWait: 5_000, timeout: 10_000 },
    );

    revalidatePath("/portal/admin/settings");
    revalidatePath("/portal/admin/payments");
    revalidatePath("/portal/parent/payments");

    return {
      status: "success",
      message: "Payment method settings saved.",
    };
  } catch (err) {
    console.error("[savePaymentSettingsAction] failed:", err);
    return {
      status: "error",
      message: "Could not save payment settings right now.",
    };
  }
}

export { upsertAcademyBankAccount };




import {
  LOGO_ALLOWED_TYPES,
  MAX_LOGO_BYTES,
  buildLogoObjectKey,
  createPresignedUploadUrl,
  deleteObjectFromR2,
  headObjectInR2,
  isLogoKeySafe,
  isR2Configured,
  type LogoMimeType,
} from "@/lib/storage/r2";

export interface LogoActionState {
  status: "idle" | "success" | "error";
  message?: string;
}

async function withDbRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (code === "P1017" || code === "P1001") {
      return await fn();
    }
    throw err;
  }
}

async function readPreviousLogoKey(): Promise<string | null> {
  const previous = await prisma.adminAuditLog.findFirst({
    where: {
      action: "PROGRAMME_UPDATED",
      changes: { path: ["event"], equals: "ACADEMY_LOGO_UPDATED" },
    },
    orderBy: { createdAt: "desc" },
    select: { changes: true },
  });

  if (!previous?.changes || typeof previous.changes !== "object") {
    return null;
  }
  const key = (previous.changes as Record<string, unknown>).storageKey;
  return typeof key === "string" ? key : null;
}

export async function createLogoUploadUrlAction(params: {
  mimeType: string;
  sizeBytes: number;
}): Promise<
  | { ok: true; uploadUrl: string; storageKey: string }
  | { ok: false; error: string }
> {
  await withDbRetry(() => requireVerifiedPortalAccess(["ADMIN"], "Settings"));

  if (!isR2Configured()) {
    return { ok: false, error: "Storage is not configured." };
  }
  if (!(params.mimeType in LOGO_ALLOWED_TYPES)) {
    return { ok: false, error: "Use a PNG, JPG, or WEBP image." };
  }
  if (params.sizeBytes <= 0 || params.sizeBytes > MAX_LOGO_BYTES) {
    return { ok: false, error: "Logo must be 2 MB or smaller." };
  }

  const storageKey = buildLogoObjectKey(params.mimeType as LogoMimeType);
  const uploadUrl = await createPresignedUploadUrl({
    key: storageKey,
    contentType: params.mimeType,
    expiresInSeconds: 180,
  });

  return { ok: true, uploadUrl, storageKey };
}

export async function finalizeLogoUploadAction(params: {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<LogoActionState> {
  try {
    const actor = await withDbRetry(() =>
      requireVerifiedPortalAccess(["ADMIN"], "Settings"),
    );

    if (
      !isLogoKeySafe(params.storageKey) ||
      !(params.mimeType in LOGO_ALLOWED_TYPES)
    ) {
      return { status: "error", message: "Invalid logo file or storage key." };
    }

    const head = await headObjectInR2(params.storageKey);
    if (!head.exists) {
      return {
        status: "error",
        message: "Uploaded logo was not found in storage.",
      };
    }

    const prevKey = await withDbRetry(readPreviousLogoKey);

    await withDbRetry(() =>
      prisma.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: actor.profile.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "ACADEMY_LOGO_UPDATED",
            mode: "CUSTOM",
            storageKey: params.storageKey,
            mimeType: head.contentType ?? params.mimeType,
            sizeBytes: head.contentLength ?? params.sizeBytes,
            updatedAt: new Date().toISOString(),
          } as Prisma.InputJsonObject,
        },
      }),
    );

    if (
      prevKey &&
      prevKey !== params.storageKey &&
      isLogoKeySafe(prevKey) &&
      isR2Configured()
    ) {
      await deleteObjectFromR2(prevKey).catch(() => {});
    }

    revalidatePath("/", "layout");
    revalidatePath("/portal", "layout");
    revalidatePath("/portal/admin/settings");

    return {
      status: "success",
      message: "Website logo updated across the application.",
    };
  } catch (err) {
    console.error("[finalizeLogoUploadAction] failed:", err);
    return {
      status: "error",
      message: "Could not save the logo right now. Please retry.",
    };
  }
}

export async function clearLogoAction(): Promise<LogoActionState> {
  try {
    const actor = await withDbRetry(() =>
      requireVerifiedPortalAccess(["ADMIN"], "Settings"),
    );

    const prevKey = await withDbRetry(readPreviousLogoKey);

    await withDbRetry(() =>
      prisma.adminAuditLog.create({
        data: {
          actorProfileId: actor.profile.id,
          targetProfileId: actor.profile.id,
          action: "PROGRAMME_UPDATED",
          changes: {
            event: "ACADEMY_LOGO_UPDATED",
            mode: "NAME_ONLY",
            storageKey: null,
            clearedAt: new Date().toISOString(),
          } as Prisma.InputJsonObject,
        },
      }),
    );

    if (prevKey && isLogoKeySafe(prevKey) && isR2Configured()) {
      await deleteObjectFromR2(prevKey).catch(() => {});
    }

    revalidatePath("/", "layout");
    revalidatePath("/portal", "layout");
    revalidatePath("/portal/admin/settings");

    return {
      status: "success",
      message: "Logo cleared. Displaying academy name only.",
    };
  } catch (err) {
    console.error("[clearLogoAction] failed:", err);
    return {
      status: "error",
      message: "Could not clear the logo right now. Please retry.",
    };
  }
}
