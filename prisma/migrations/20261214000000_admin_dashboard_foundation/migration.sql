-- Add the admin account-management audit trail without changing existing records.
CREATE TYPE "AdminAuditAction" AS ENUM ('PROFILE_ADMINISTRATION_UPDATED');

CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "actorProfileId" TEXT,
    "targetProfileId" TEXT,
    "action" "AdminAuditAction" NOT NULL,
    "changes" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AdminAuditLog_actorProfileId_createdAt_idx" ON "AdminAuditLog"("actorProfileId", "createdAt");
CREATE INDEX "AdminAuditLog_targetProfileId_createdAt_idx" ON "AdminAuditLog"("targetProfileId", "createdAt");
CREATE INDEX "AdminAuditLog_createdAt_idx" ON "AdminAuditLog"("createdAt");

ALTER TABLE "AdminAuditLog"
  ADD CONSTRAINT "AdminAuditLog_actorProfileId_fkey"
  FOREIGN KEY ("actorProfileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "AdminAuditLog"
  ADD CONSTRAINT "AdminAuditLog_targetProfileId_fkey"
  FOREIGN KEY ("targetProfileId") REFERENCES "Profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
