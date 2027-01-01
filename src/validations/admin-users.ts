import { z } from "zod";

export const adminUserUpdateSchema = z.object({
  profileId: z.string().cuid(),
  role: z.enum(["PROSPECT", "ADMIN", "TUTOR", "PARENT", "STUDENT"]),
  approvalStatus: z.enum(["PENDING", "APPROVED", "REJECTED"]),
  isActive: z.enum(["true", "false"]).transform((value) => value === "true"),
});

export function canChangeAdminAccess(input: {
  actorProfileId: string;
  targetProfileId: string;
  targetIsActiveAdmin: boolean;
  targetWillRemainActiveAdmin: boolean;
  activeAdminCount: number;
}) {
  if (input.actorProfileId === input.targetProfileId) return false;
  if (
    input.targetIsActiveAdmin &&
    !input.targetWillRemainActiveAdmin &&
    input.activeAdminCount <= 1
  ) return false;
  return true;
}
