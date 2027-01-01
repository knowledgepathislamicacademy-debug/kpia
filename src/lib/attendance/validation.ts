
import { z } from "zod";
import type { AttendanceStatus } from "@/generated/prisma/client";

export const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  "PRESENT",
  "LATE",
  "ABSENT",
  "EXCUSED",
];

export const markAttendanceSchema = z.object({
  classGroupId: z.string().trim().min(1, "Invalid cohort reference."),
  studentId: z.string().trim().min(1, "Invalid student reference."),
  sessionDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Session date must be YYYY-MM-DD."),
  status: z.enum(["PRESENT", "LATE", "ABSENT", "EXCUSED"]),
  notes: z.string().trim().max(240).optional().or(z.literal("")),
});

export const adminCorrectAttendanceSchema = markAttendanceSchema.extend({
  reason: z
    .string()
    .trim()
    .min(3, "Provide a short reason for the attendance correction.")
    .max(240),
});

export function parseCanonicalSessionDate(dateStr: string): Date {
  const parsed = new Date(`${dateStr}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid session date.");
  }
  return parsed;
}

export function formatSessionDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

