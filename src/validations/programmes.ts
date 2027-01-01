// import { z } from "zod";

// const PHONE_REGEX = /^[+\d][\d\s().-]{6,23}$/;
// const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// export const programmeUpsertSchema = z.object({
//   id: z.string().cuid().optional().or(z.literal("")),
//   slug: z
//     .string()
//     .trim()
//     .toLowerCase()
//     .min(2, "Slug must be at least 2 characters.")
//     .max(80, "Slug must be 80 characters or fewer.")
//     .regex(SLUG_REGEX, "Use lowercase letters, numbers, and hyphens only."),
//   title: z
//     .string()
//     .trim()
//     .min(2, "Programme title is required.")
//     .max(140, "Title must be 140 characters or fewer."),
//   arabicTitle: z
//     .string()
//     .trim()
//     .max(140, "Arabic title must be 140 characters or fewer.")
//     .optional()
//     .or(z.literal("")),
//   category: z
//     .string()
//     .trim()
//     .min(2, "Category is required.")
//     .max(60, "Category must be 60 characters or fewer."),
//   summary: z.string().trim().max(600).optional().or(z.literal("")),
//   outcomes: z.string().trim().max(1200).optional().or(z.literal("")),
//   eligibility: z.string().trim().max(300).optional().or(z.literal("")),
//   scheduleSummary: z.string().trim().max(300).optional().or(z.literal("")),
//   feeMinor: z
//     .string()
//     .trim()
//     .optional()
//     .or(z.literal(""))
//     .transform((val) => {
//       if (!val) return null;
//       const num = Number.parseInt(val, 10);
//       return Number.isFinite(num) && num >= 0 ? num : null;
//     }),
//   currency: z.string().trim().min(3).max(6).default("NGN"),
//   capacity: z
//     .string()
//     .trim()
//     .optional()
//     .or(z.literal(""))
//     .transform((val) => {
//       if (!val) return null;
//       const num = Number.parseInt(val, 10);
//       return Number.isFinite(num) && num > 0 ? num : null;
//     }),
//   sortOrder: z
//     .string()
//     .trim()
//     .optional()
//     .or(z.literal(""))
//     .transform((val) => {
//       if (!val) return 0;
//       const num = Number.parseInt(val, 10);
//       return Number.isFinite(num) ? num : 0;
//     }),
//   isSeasonal: z
//     .enum(["true", "false"])
//     .optional()
//     .transform((v) => v === "true"),
//   isActive: z
//     .enum(["true", "false"])
//     .optional()
//     .default("true")
//     .transform((v) => v === "true"),
// });

// export const programmeRegistrationSchema = z.object({
//   programmeId: z.string().cuid("Select a valid programme."),
//   applicantName: z
//     .string()
//     .trim()
//     .min(2, "Full name is required.")
//     .max(120),
//   applicantEmail: z
//     .string()
//     .trim()
//     .toLowerCase()
//     .email("Enter a valid email address."),
//   applicantPhone: z
//     .string()
//     .trim()
//     .min(7, "Phone or WhatsApp number is required.")
//     .max(25)
//     .regex(PHONE_REGEX, "Enter a valid phone or WhatsApp number."),
//   studentName: z
//     .string()
//     .trim()
//     .min(2, "Learner/student name is required.")
//     .max(120),
//   learningLevel: z.string().trim().max(120).optional().or(z.literal("")),
//   notes: z.string().trim().max(800).optional().or(z.literal("")),
// });




// export const registrationReviewSchema = z.object({
//   registrationId: z.string().cuid(),
//   status: z.enum([
//     "PENDING_REVIEW",
//     "APPROVED",
//     "WAITLISTED",
//     "REJECTED",
//     "CANCELLED",
//   ]),
//   reviewNote: z.string().trim().max(400).optional().or(z.literal("")),
// });

// export const learnerBundleFeeSchema = z.object({
//   studentName: z.string().trim().min(2).max(120),
//   applicantEmail: z.string().trim().toLowerCase().email(),
//   studentProfileId: z.string().cuid().optional().or(z.literal("")),
//   applicantProfileId: z.string().cuid().optional().or(z.literal("")),
//   amountNaira: z
//     .string()
//     .trim()
//     .min(1, "Enter the total bundle fee.")
//     .transform((val) => {
//       const numeric = Number(val);
//       if (!Number.isFinite(numeric) || numeric < 0 || numeric > 100_000_000) {
//         return Number.NaN;
//       }
//       return Math.round(numeric * 100);
//     })
//     .refine((val) => Number.isFinite(val) && val >= 0, {
//       message: "Enter a valid amount in Naira.",
//     }),
//   paymentState: z.enum(["UNPAID", "PENDING_VERIFICATION", "PAID", "WAIVED"]),
// });


// export const parentStudentLinkSchema = z.object({
//   parentProfileId: z.string().cuid().optional().or(z.literal("")),
//   studentEmail: z
//     .string()
//     .trim()
//     .toLowerCase()
//     .email("Enter a valid student email address."),
// });



import { z } from "zod";
import { isValidProgrammeSlug, slugifyProgrammeTitle } from "./slug";

const PHONE_REGEX = /^[+\d][\d\s().-]{6,23}$/;

function parseOptionalNonNegativeInt(fieldLabel: string) {
  return z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val, ctx) => {
      if (!val) return null;
      if (!/^\d+$/.test(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${fieldLabel} must be a whole number.`,
        });
        return z.NEVER;
      }
      const parsed = Number.parseInt(val, 10);
      if (!Number.isSafeInteger(parsed) || parsed < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${fieldLabel} must be 0 or greater.`,
        });
        return z.NEVER;
      }
      return parsed;
    });
}

function parseOptionalPositiveInt(fieldLabel: string) {
  return z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val, ctx) => {
      if (!val) return null;
      if (!/^\d+$/.test(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${fieldLabel} must be a whole number.`,
        });
        return z.NEVER;
      }
      const parsed = Number.parseInt(val, 10);
      if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${fieldLabel} must be at least 1.`,
        });
        return z.NEVER;
      }
      return parsed;
    });
}

export const programmeUpsertSchema = z
  .object({
    id: z.string().cuid().optional().or(z.literal("")),
    slug: z.string().trim().toLowerCase().max(80).optional().or(z.literal("")),
    title: z
      .string()
      .trim()
      .min(2, "Programme title is required.")
      .max(140, "Title must be 140 characters or fewer."),
    arabicTitle: z
      .string()
      .trim()
      .max(140, "Arabic title must be 140 characters or fewer.")
      .optional()
      .or(z.literal("")),
    category: z
      .string()
      .trim()
      .min(2, "Category is required.")
      .max(60, "Category must be 60 characters or fewer."),
    summary: z.string().trim().max(600).optional().or(z.literal("")),
    outcomes: z.string().trim().max(1200).optional().or(z.literal("")),
    eligibility: z.string().trim().max(300).optional().or(z.literal("")),
    scheduleSummary: z.string().trim().max(300).optional().or(z.literal("")),
    feeMinor: parseOptionalNonNegativeInt("Fee"),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code (e.g. NGN).")
      .default("NGN"),
    capacity: parseOptionalPositiveInt("Capacity"),
    sortOrder: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val, ctx) => {
        if (!val) return 0;
        if (!/^-?\d+$/.test(val)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Display order must be a whole number.",
          });
          return z.NEVER;
        }
        const parsed = Number.parseInt(val, 10);
        if (!Number.isSafeInteger(parsed)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Display order is out of range.",
          });
          return z.NEVER;
        }
        return parsed;
      }),
    isSeasonal: z
      .enum(["true", "false"])
      .optional()
      .transform((v) => v === "true"),
    isActive: z
      .enum(["true", "false"])
      .optional()
      .default("true")
      .transform((v) => v === "true"),
  })
  .transform((data, ctx) => {
    const normalizedSlug = data.slug
      ? slugifyProgrammeTitle(data.slug)
      : slugifyProgrammeTitle(data.title);

    if (normalizedSlug.length < 2 || !isValidProgrammeSlug(normalizedSlug)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slug"],
        message:
          "Slug must be at least 2 characters using lowercase letters, numbers, and hyphens.",
      });
      return z.NEVER;
    }

    return {
      ...data,
      slug: normalizedSlug,
    };
  });

export const programmeRegistrationSchema = z.object({
  programmeId: z.string().cuid("Select a valid programme."),
  applicantName: z
    .string()
    .trim()
    .min(2, "Full name is required.")
    .max(120),
  applicantEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  applicantPhone: z
    .string()
    .trim()
    .min(7, "Phone or WhatsApp number is required.")
    .max(25)
    .regex(PHONE_REGEX, "Enter a valid phone or WhatsApp number."),
  studentName: z
    .string()
    .trim()
    .min(2, "Learner/student name is required.")
    .max(120),
  learningLevel: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(800).optional().or(z.literal("")),
});

export const registrationReviewSchema = z.object({
  registrationId: z.string().cuid(),
  status: z.enum([
    "PENDING_REVIEW",
    "APPROVED",
    "WAITLISTED",
    "REJECTED",
    "CANCELLED",
  ]),
  reviewNote: z.string().trim().max(400).optional().or(z.literal("")),
});

export const learnerBundleFeeSchema = z.object({
  studentName: z.string().trim().min(2).max(120),
  applicantEmail: z.string().trim().toLowerCase().email(),
  studentProfileId: z.string().cuid().optional().or(z.literal("")),
  applicantProfileId: z.string().cuid().optional().or(z.literal("")),
  amountNaira: z
    .string()
    .trim()
    .min(1, "Enter the total bundle fee.")
    .transform((val) => {
      const numeric = Number(val);
      if (!Number.isFinite(numeric) || numeric < 0 || numeric > 100_000_000) {
        return Number.NaN;
      }
      return Math.round(numeric * 100);
    })
    .refine((val) => Number.isFinite(val) && val >= 0, {
      message: "Enter a valid amount in Naira.",
    }),
  paymentState: z.enum(["UNPAID", "PENDING_VERIFICATION", "PAID", "WAIVED"]),
});

export const parentStudentLinkSchema = z.object({
  parentProfileId: z.string().cuid().optional().or(z.literal("")),
  studentEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid student email address."),
});

