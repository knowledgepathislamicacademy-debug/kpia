import { z } from "zod";

export const createAssignmentSchema = z.object({
  classGroupId: z.string().trim().min(1, "Select a cohort."),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(140),
  instructions: z
    .string()
    .trim()
    .min(5, "Instructions must be at least 5 characters.")
    .max(4000),
  dueDate: z
    .string()
    .trim()
    .min(1, "Due date is required.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Due date must be YYYY-MM-DD."),
  dueTime: z
    .string()
    .trim()
    .min(1, "Cutoff time is required.")
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Cutoff time must be HH:mm."),
});

export const submitTextAssignmentSchema = z.object({
  assignmentId: z.string().trim().min(1, "Invalid assignment."),
  textContent: z
    .string()
    .trim()
    .min(3, "Enter your submission text.")
    .max(10000),
});

export const gradeSubmissionSchema = z.object({
  submissionId: z.string().trim().min(1, "Invalid submission."),
  feedbackText: z
    .string()
    .trim()
    .min(2, "Enter written feedback.")
    .max(4000),
});
