import { z } from "zod";

export const createClassGroupSchema = z.object({
  title: z.string().trim().min(2, "Enter a class title.").max(120),
  programmeId: z.string().cuid("Select a valid programme."),
  tutorId: z.string().cuid("Select an approved tutor."),
  scheduleNote: z.string().trim().max(240).optional().or(z.literal("")),
  isActive: z
    .string()
    .optional()
    .transform((val) => val === "true" || val === "on"),
});

export const updateClassGroupSchema = z.object({
  classGroupId: z.string().cuid("Invalid class reference."),
  title: z.string().trim().min(2, "Enter a class title.").max(120),
  programmeId: z.string().cuid("Select a valid programme."),
  tutorId: z.string().cuid("Select an approved tutor."),
  scheduleNote: z.string().trim().max(240).optional().or(z.literal("")),
  handoverReason: z.string().trim().max(240).optional().or(z.literal("")),
  resetPlacements: z
    .string()
    .optional()
    .transform((val) => val === "true" || val === "on"),
});

export const deleteClassGroupSchema = z.object({
  classGroupId: z.string().cuid("Invalid class reference."),
});

export const toggleClassGroupStatusSchema = z.object({
  classGroupId: z.string().cuid(),
  isActive: z.string().transform((val) => val === "true"),
});

export const reassignClassTutorSchema = z.object({
  classGroupId: z.string().cuid("Invalid class reference."),
  tutorId: z.string().cuid("Select an approved tutor."),
  reason: z
    .string()
    .trim()
    .min(3, "Provide a brief handover or reassignment reason.")
    .max(240),
});

export const overridePlaceEnrollmentSchema = z.object({
  enrollmentId: z.string().cuid("Invalid enrollment reference."),
  classGroupId: z.string().cuid("Select a target class."),
  overrideReason: z
    .string()
    .trim()
    .min(3, "Provide a short reason for manual placement or override.")
    .max(240),
});

export const unplaceEnrollmentSchema = z.object({
  enrollmentId: z.string().cuid("Invalid enrollment reference."),
});
