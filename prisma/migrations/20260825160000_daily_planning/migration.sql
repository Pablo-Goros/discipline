-- A dated plan is independent from a task's schedule. Soft-deleted tasks keep
-- their referenced plan history because no task foreign key cascades deletion.
CREATE TABLE "daily_plans" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "plannedFor" DATE NOT NULL,
    "mustTaskId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_plans_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "daily_plan_shoulds" (
    "id" TEXT NOT NULL,
    "dailyPlanId" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "daily_plan_shoulds_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "daily_plans_userId_plannedFor_key" ON "daily_plans"("userId", "plannedFor");
CREATE UNIQUE INDEX "daily_plan_shoulds_dailyPlanId_taskId_key" ON "daily_plan_shoulds"("dailyPlanId", "taskId");
CREATE UNIQUE INDEX "daily_plan_shoulds_dailyPlanId_position_key" ON "daily_plan_shoulds"("dailyPlanId", "position");

ALTER TABLE "daily_plans" ADD CONSTRAINT "daily_plans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "daily_plans" ADD CONSTRAINT "daily_plans_mustTaskId_fkey" FOREIGN KEY ("mustTaskId") REFERENCES "tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "daily_plan_shoulds" ADD CONSTRAINT "daily_plan_shoulds_dailyPlanId_fkey" FOREIGN KEY ("dailyPlanId") REFERENCES "daily_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "daily_plan_shoulds" ADD CONSTRAINT "daily_plan_shoulds_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "tasks"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
