ALTER TABLE "users" ADD COLUMN "weightGoalKg" DECIMAL(6,2);

CREATE TABLE "weight_entries" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "recordedOn" DATE NOT NULL,
  "weightKg" DECIMAL(6,2) NOT NULL,
  "notes" VARCHAR(500),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "weight_entries_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "weight_entries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "weight_entries_weight_positive" CHECK ("weightKg" > 0 AND "weightKg" <= 1000)
);

ALTER TABLE "users" ADD CONSTRAINT "users_weight_goal_positive" CHECK ("weightGoalKg" IS NULL OR ("weightGoalKg" > 0 AND "weightGoalKg" <= 1000));
CREATE UNIQUE INDEX "weight_entries_userId_recordedOn_key" ON "weight_entries"("userId", "recordedOn");
CREATE INDEX "weight_entries_userId_recordedOn_idx" ON "weight_entries"("userId", "recordedOn");
