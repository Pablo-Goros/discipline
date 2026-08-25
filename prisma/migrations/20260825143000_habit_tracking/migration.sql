-- Scheduled habits use owner-local DATE values. Completion uniqueness is the
-- durable one-completion-per-habit-per-local-day invariant.
CREATE TYPE "HabitScheduleKind" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY');

CREATE TABLE "habits" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT,
    "scheduleKind" "HabitScheduleKind" NOT NULL,
    "weekdays" INTEGER[] NOT NULL,
    "dayOfMonth" INTEGER,
    "createdOn" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "habits_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "habit_completions" (
    "id" TEXT NOT NULL,
    "habitId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "completedOn" DATE NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "habit_completions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "habits_userId_idx" ON "habits"("userId");
CREATE UNIQUE INDEX "habit_completions_habitId_completedOn_key" ON "habit_completions"("habitId", "completedOn");
CREATE INDEX "habit_completions_userId_completedOn_idx" ON "habit_completions"("userId", "completedOn");

ALTER TABLE "habits" ADD CONSTRAINT "habits_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "habit_completions" ADD CONSTRAINT "habit_completions_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "habit_completions" ADD CONSTRAINT "habit_completions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
