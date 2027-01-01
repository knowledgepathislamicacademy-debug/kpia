import { describe, expect, it } from "vitest";

import { hasRequiredRole } from "@/lib/auth/role-policy";
import { createRawAuthToken, hashAuthToken } from "@/lib/auth/token-crypto";
import { isApprovedAuthDatabaseConfigured } from "@/lib/auth/database-target";
import {
  emailSchema,
  registerSchema,
  resetPasswordSchema,
  sanitizeRedirectPath,
} from "@/validations/auth";

describe("auth input validation", () => {
  it("allows intended account roles and denies unassigned roles", () => {
    expect(hasRequiredRole("PARENT", ["PARENT", "STUDENT"])).toBe(true);
    expect(hasRequiredRole("STUDENT", ["PARENT", "STUDENT"])).toBe(true);
    expect(hasRequiredRole("ADMIN", ["PARENT", "STUDENT"])).toBe(false);
    expect(hasRequiredRole("ADMIN", ["ADMIN"])).toBe(true);
  });

  it("normalizes email addresses before provider calls", () => {
    expect(emailSchema.parse({ email: "  FAMILY@EXAMPLE.COM " }).email).toBe(
      "family@example.com",
    );
  });

  it("allows only parent/student account roles, never privileged roles", () => {
    const base = {
      fullName: "Amina Yusuf",
      email: "amina@example.com",
      phone: "+234 800 000 0000",
      password: "correct horse battery",
      confirmPassword: "correct horse battery",
    };
    expect(registerSchema.safeParse({ ...base, role: "PARENT" }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, role: "STUDENT" }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, role: "ADMIN" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, role: "TUTOR" }).success).toBe(false);
  });

  it("requires a valid phone or WhatsApp number for registration", () => {
    const withoutPhone = registerSchema.safeParse({
      fullName: "Amina Yusuf",
      email: "amina@example.com",
      role: "PARENT",
      password: "correct horse battery",
      confirmPassword: "correct horse battery",
    });
    expect(withoutPhone.success).toBe(false);
    expect(registerSchema.safeParse({
      fullName: "Amina Yusuf",
      email: "amina@example.com",
      phone: "+234 800 000 0000",
      role: "PARENT",
      password: "correct horse battery",
      confirmPassword: "correct horse battery",
    }).success).toBe(true);
  });

  it("requires matching passwords and the minimum length during recovery", () => {
    expect(resetPasswordSchema.safeParse({ password: "short", confirmPassword: "short" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "a sufficiently long passphrase", confirmPassword: "different" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "a sufficiently long passphrase", confirmPassword: "a sufficiently long passphrase" }).success).toBe(true);
  });

  it("accepts safe local redirects and rejects external or auth-loop paths", () => {
    expect(sanitizeRedirectPath("/portal?view=home", "/portal")).toBe("/portal?view=home");
    expect(sanitizeRedirectPath("https://attacker.example", "/portal")).toBe("/portal");
    expect(sanitizeRedirectPath("//attacker.example", "/portal")).toBe("/portal");
    expect(sanitizeRedirectPath("/\\attacker.example", "/portal")).toBe("/portal");
    expect(sanitizeRedirectPath("/auth/callback", "/portal")).toBe("/portal");
  });

  it("permits only the selected Supabase project and environment", () => {
    const previous = {
      url: process.env.DATABASE_URL,
      ref: process.env.SUPABASE_PROJECT_REF,
      configuredEnvironment: process.env.DATABASE_ENVIRONMENT,
      vercelEnvironment: process.env.VERCEL_ENV,
    };
    try {
      process.env.SUPABASE_PROJECT_REF = "devref123";
      process.env.DATABASE_ENVIRONMENT = "development";
      delete process.env.VERCEL_ENV;
      process.env.DATABASE_URL = "postgresql://prisma.devref123:pass@aws-0-eu.pooler.supabase.com:6543/postgres";
      expect(isApprovedAuthDatabaseConfigured()).toBe(true);
      process.env.DATABASE_URL = "postgresql://prisma:pass@db.devref123.supabase.co:5432/postgres";
      expect(isApprovedAuthDatabaseConfigured()).toBe(true);
      process.env.DATABASE_URL = "postgresql://prisma.otherref:pass@aws-0-eu.pooler.supabase.com:6543/postgres";
      expect(isApprovedAuthDatabaseConfigured()).toBe(false);
      process.env.DATABASE_URL = "postgresql://user:pass@database.example.org/db";
      expect(isApprovedAuthDatabaseConfigured()).toBe(false);
      process.env.DATABASE_ENVIRONMENT = "production";
      expect(isApprovedAuthDatabaseConfigured()).toBe(false);
    } finally {
      for (const [name, value] of Object.entries({
        DATABASE_URL: previous.url,
        SUPABASE_PROJECT_REF: previous.ref,
        DATABASE_ENVIRONMENT: previous.configuredEnvironment,
        VERCEL_ENV: previous.vercelEnvironment,
      })) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    }
  });
});

describe("single-use token material", () => {
  it("creates high-entropy URL-safe tokens and stores a one-way hash", () => {
    const token = createRawAuthToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{40,50}$/);
    expect(hashAuthToken(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashAuthToken(token)).not.toBe(token);
    expect(hashAuthToken(token)).toBe(hashAuthToken(token));
    expect(createRawAuthToken()).not.toBe(token);
  });
});
