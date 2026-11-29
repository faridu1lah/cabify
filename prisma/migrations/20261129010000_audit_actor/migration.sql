ALTER TABLE "AuditLog" ALTER COLUMN "tenantId" DROP NOT NULL;
ALTER TABLE "AuditLog" ADD COLUMN "actorUserId" UUID, ADD COLUMN "actorName" VARCHAR(160), ADD COLUMN "actorEmail" VARCHAR(254);
UPDATE "AuditLog" SET "actorUserId" = COALESCE(metadata->>'actorId',metadata->>'actorUserId',metadata->>'platformActorId')::uuid
WHERE COALESCE(metadata->>'actorId',metadata->>'actorUserId',metadata->>'platformActorId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
UPDATE "AuditLog" AS a SET "actorUserId" = m."userId" FROM "Membership" m WHERE a."actorUserId" IS NULL AND a."actorMembershipId" = m.id;
-- Historic actor names are resolved from current users; do not invent historic snapshots.
CREATE INDEX "AuditLog_actorUserId_createdAt_idx" ON "AuditLog"("actorUserId","createdAt");
CREATE INDEX "AuditLog_createdAt_id_idx" ON "AuditLog"("createdAt","id");
