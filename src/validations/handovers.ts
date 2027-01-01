import { z } from "zod";

export const createTutorHandoverSchema = z.object({
  classGroupId: z.string().trim().min(1, "Invalid cohort reference."),
  milestone: z
    .string()
    .trim()
    .min(2, "Enter a brief milestone.")
    .max(120, "Milestone must be 120 characters or fewer."),
  summary: z
    .string()
    .trim()
    .min(5, "Enter a handover summary.")
    .max(1000, "Summary must be 1000 characters or fewer."),
  nextSteps: z
    .string()
    .trim()
    .min(3, "Enter next steps for the cohort.")
    .max(600, "Next steps must be 600 characters or fewer."),
});
