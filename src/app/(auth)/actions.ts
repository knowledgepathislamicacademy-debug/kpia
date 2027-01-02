"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";
import { auth, signIn, signOut } from "@/auth";
import {
  emailSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  sanitizeRedirectPath,
} from "@/validations/auth";
import { getDefaultPortalRoute } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { hashAuthToken, issueAuthToken } from "@/lib/auth/tokens";
import { sendAuthEmail } from "@/lib/auth/email";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";

export type AuthActionStatus =
  | "idle"
  | "error"
  | "verification_sent"
  | "message_sent"
  | "success";

export interface AuthActionState {
  status: AuthActionStatus;
  message?: string;
  fieldErrors?: {
    fullName?: string[];
    email?: string[];
    phone?: string[];
    role?: string[];
    password?: string[];
    confirmPassword?: string[];
  };
}

const GENERIC_REQUEST =
  "If the request can be processed, an email will arrive shortly. Check your inbox and spam folder.";
async function requestAddress() {
  const { headers } = await import("next/headers");
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export async function signInAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    redirectTo: formData.get("redirectTo") ?? undefined,
  });
  if (!parsed.success)
    return {
      status: "error",
      message: "Please enter a valid email address and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  if (!isApprovedAuthDatabaseConfigured())
    return {
      status: "error",
      message:
        "Sign-in is temporarily unavailable while the development database is being configured.",
    };
  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: sanitizeRedirectPath(
        parsed.data.redirectTo,
        getDefaultPortalRoute(),
      ),
    });
  } catch (error) {
    if (error instanceof AuthError)
      return {
        status: "error",
        message:
          "Invalid email or password, or this account is not yet available.",
      };
    throw error;
  }
  return {
    status: "error",
    message: "Sign-in could not be completed. Please try again.",
  };
}

export async function registerAccountAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    role: formData.get("role"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success)
    return {
      status: "error",
      message: "Please review and correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  if (!isApprovedAuthDatabaseConfigured())
    return {
      status: "error",
      message:
        "Registration is temporarily unavailable while the development database is being configured.",
    };
  const address = await requestAddress();
  if (
    !(await checkRateLimit(
      `register-email:${parsed.data.email}`,
      5,
      60 * 60,
    )) ||
    !(await checkRateLimit(`register-ip:${address}`, 20, 60 * 60))
  )
    return {
      status: "error",
      message: "Registration is temporarily limited. Please try again later.",
    };
  try {
    const passwordHash = await argon2.hash(parsed.data.password, {
      type: argon2.argon2id,
    });
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        passwordHash,
        profile: {
          create: {
            fullName: parsed.data.fullName,
            phone: parsed.data.phone,
            role: parsed.data.role,
            approvalStatus: "PENDING",
          },
        },
        auditEvents: { create: { type: "REGISTERED" } },
      },
    });
    const token = await issueAuthToken(user.id, "EMAIL_VERIFICATION", 60 * 24);
    await sendAuthEmail(user.email, token, "verify");
    revalidatePath("/portal/admin");
    revalidatePath("/portal/admin/users");
  } catch (error) {
    // Do not reveal whether an email is already registered; failed email sends remain recoverable by resend.
    console.error("[auth:register] Registration/email delivery failed", {
      kind: error instanceof Error ? error.name : "unknown",
    });
  }
  return { status: "verification_sent", message: GENERIC_REQUEST };
}

export async function resendVerificationAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success)
    return {
      status: "error",
      message: "Please enter a valid email address.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  const address = await requestAddress();
  if (
    !(await checkRateLimit(`resend-email:${parsed.data.email}`, 3, 60 * 60)) ||
    !(await checkRateLimit(`resend-ip:${address}`, 10, 60 * 60))
  )
    return { status: "verification_sent", message: GENERIC_REQUEST };
  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });
    if (user && !user.emailVerifiedAt)
      await sendAuthEmail(
        user.email,
        await issueAuthToken(user.id, "EMAIL_VERIFICATION", 60 * 24),
        "verify",
      );
  } catch (error) {
    console.error("[auth:verification-resend] Delivery failed", {
      kind: error instanceof Error ? error.name : "unknown",
    });
  }
  return { status: "verification_sent", message: GENERIC_REQUEST };
}

export async function confirmEmailAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isApprovedAuthDatabaseConfigured())
    return {
      status: "error",
      message:
        "Email verification is not configured yet. Please try again later.",
    };
  const token = String(formData.get("token") ?? "");
  if (token.length < 30 || token.length > 100)
    return {
      status: "error",
      message:
        "This verification link is invalid or expired. Request a new link.",
    };
  const now = new Date();
  try {
    const result = await prisma.$transaction(async (tx) => {
      const consumed = await tx.authToken.updateMany({
        where: {
          tokenHash: hashAuthToken(token),
          purpose: "EMAIL_VERIFICATION",
          consumedAt: null,
          expiresAt: { gt: now },
        },
        data: { consumedAt: now },
      });
      if (consumed.count !== 1) return false;
      const authToken = await tx.authToken.findUnique({
        where: { tokenHash: hashAuthToken(token) },
      });
      if (!authToken) return false;
      await tx.user.update({
        where: { id: authToken.userId },
        data: {
          emailVerifiedAt: now,
          auditEvents: { create: { type: "EMAIL_VERIFIED" } },
        },
      });
      return true;
    });
    if (!result)
      return {
        status: "error",
        message:
          "This verification link is invalid, expired, or already used. Request a new link.",
      };
  } catch {
    return {
      status: "error",
      message: "Verification is temporarily unavailable. Please try again.",
    };
  }
  revalidatePath("/", "layout");
  return {
    status: "success",
    message: "Your email is verified. Sign in to continue.",
  };
}

export async function requestPasswordResetAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success)
    return {
      status: "error",
      message: "Please enter a valid email address.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  const address = await requestAddress();
  const allowed =
    (await checkRateLimit(`reset-email:${parsed.data.email}`, 3, 60 * 60)) &&
    (await checkRateLimit(`reset-ip:${address}`, 10, 60 * 60));
  try {
    if (allowed) {
      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
      });
      if (user?.emailVerifiedAt) {
        await prisma.authAuditEvent.create({
          data: { userId: user.id, type: "PASSWORD_RESET_REQUESTED" },
        });
        await sendAuthEmail(
          user.email,
          await issueAuthToken(user.id, "PASSWORD_RESET", 30),
          "reset",
        );
      }
    }
  } catch (error) {
    console.error("[auth:password-reset-request] Delivery failed", {
      kind: error instanceof Error ? error.name : "unknown",
    });
  }
  return { status: "message_sent", message: GENERIC_REQUEST };
}

export async function updatePasswordAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isApprovedAuthDatabaseConfigured())
    return {
      status: "error",
      message:
        "Password recovery is not configured yet. Please try again later.",
    };
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success)
    return {
      status: "error",
      message: "Please review and correct the password fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  const token = String(formData.get("token") ?? "");
  if (token.length < 30 || token.length > 100)
    return {
      status: "error",
      message: "This reset link is invalid or expired. Request a new link.",
    };
  const now = new Date();
  const tokenHash = hashAuthToken(token);
  const passwordHash = await argon2.hash(parsed.data.password, {
    type: argon2.argon2id,
  });
  try {
    const updated = await prisma.$transaction(async (tx) => {
      const authToken = await tx.authToken.findFirst({
        where: {
          tokenHash,
          purpose: "PASSWORD_RESET",
          consumedAt: null,
          expiresAt: { gt: now },
        },
        include: { user: { include: { profile: true } } },
      });
      if (!authToken?.user.emailVerifiedAt || !authToken.user.profile?.isActive)
        return false;
      const consumed = await tx.authToken.updateMany({
        where: { id: authToken.id, consumedAt: null, expiresAt: { gt: now } },
        data: { consumedAt: now },
      });
      if (consumed.count !== 1) return false;
      await tx.user.update({
        where: { id: authToken.userId },
        data: {
          passwordHash,
          sessionVersion: { increment: 1 },
          auditEvents: { create: { type: "PASSWORD_RESET_COMPLETED" } },
        },
      });
      await tx.authToken.updateMany({
        where: {
          userId: authToken.userId,
          purpose: "PASSWORD_RESET",
          consumedAt: null,
        },
        data: { consumedAt: now },
      });
      return true;
    });
    if (!updated)
      return {
        status: "error",
        message:
          "This reset link is invalid, expired, or already used. Request a new link.",
      };
  } catch {
    return {
      status: "error",
      message:
        "Password reset is temporarily unavailable. Please request a new link later.",
    };
  }
  revalidatePath("/", "layout");
  redirect("/login?password=updated");
}

export async function signOutAction(): Promise<void> {
  const session = await auth();
  if (session?.user?.id && isApprovedAuthDatabaseConfigured()) {
    await prisma.authAuditEvent
      .create({ data: { userId: session.user.id, type: "LOGOUT" } })
      .catch(() => undefined);
  }
  revalidatePath("/portal", "layout");
  await signOut({ redirectTo: "/login" });
}
