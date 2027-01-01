import { z } from "zod";

export const SELF_SIGNUP_ROLES = ["PARENT", "STUDENT", "TUTOR"] as const;
export type SelfSignupRole = (typeof SELF_SIGNUP_ROLES)[number];


const PHONE_REGEX = /^[+\d][\d\s().-]{6,23}$/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  redirectTo: z.string().trim().optional(),
});

export const emailSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(120, "Full name must be 120 characters or fewer."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address."),
    phone: z
      .string()
      .trim()
      .min(7, "Phone or WhatsApp number is required.")
      .max(25, "Phone number is too long.")
      .regex(
        PHONE_REGEX,
        "Enter a valid phone or WhatsApp number (include country code if outside Nigeria).",
      ),
    role: z.enum(SELF_SIGNUP_ROLES, {
    message: "Select Parent, Student, or Tutor to create an account.",
    }),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;

export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallbackPath: string,
): string {
  if (!candidate) return fallbackPath;
  if (
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return fallbackPath;
  }
  if (
    candidate.startsWith("/login") ||
    candidate.startsWith("/register") ||
    candidate.startsWith("/auth")
  ) {
    return fallbackPath;
  }
  return candidate;
}
