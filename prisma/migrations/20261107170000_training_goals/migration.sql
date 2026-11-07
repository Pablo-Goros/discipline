CREATE TABLE "training_goals" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "effectiveWeek" DATE NOT NULL,
  "target" INTEGER NOT NULL,
  CONSTRAINT "training_goals_target_check" CHECK ("target" > 0),
  CONSTRAINT "training_goals_week_check" CHECK (EXTRACT(ISODOW FROM "effectiveWeek") = 1),
  CONSTRAINT "training_goals_user_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "training_goals_userId_effectiveWeek_key" ON "training_goals"("userId", "effectiveWeek");
