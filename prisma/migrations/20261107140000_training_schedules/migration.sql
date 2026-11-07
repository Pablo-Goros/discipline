CREATE TABLE "training_schedules" (
 "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "routineId" TEXT NOT NULL,
 "weekdays" INTEGER[] NOT NULL, "startsOn" DATE NOT NULL, "endsBefore" DATE,
 CONSTRAINT "training_schedules_weekdays_check" CHECK ("weekdays" <@ ARRAY[0,1,2,3,4,5,6]),
 CONSTRAINT "training_schedules_dates_check" CHECK ("endsBefore" IS NULL OR "endsBefore" >= "startsOn"),
 CONSTRAINT "training_schedules_user_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
 CONSTRAINT "training_schedules_routine_fkey" FOREIGN KEY ("routineId", "userId") REFERENCES "routines"("id", "userId") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "training_schedules_id_userId_routineId_key" ON "training_schedules"("id", "userId", "routineId");
CREATE INDEX "training_schedules_userId_routineId_idx" ON "training_schedules"("userId", "routineId");
CREATE UNIQUE INDEX "training_schedules_active_routine_key" ON "training_schedules"("routineId") WHERE "endsBefore" IS NULL;
CREATE TABLE "training_occurrences" (
 "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "routineId" TEXT NOT NULL, "scheduleId" TEXT NOT NULL,
 "originalDate" DATE NOT NULL, "scheduledDate" DATE NOT NULL,
 "isException" BOOLEAN NOT NULL DEFAULT false, "skipped" BOOLEAN NOT NULL DEFAULT false, "cancelled" BOOLEAN NOT NULL DEFAULT false,
 CONSTRAINT "training_occurrences_user_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
 CONSTRAINT "training_occurrences_routine_fkey" FOREIGN KEY ("routineId", "userId") REFERENCES "routines"("id", "userId") ON DELETE CASCADE,
 CONSTRAINT "training_occurrences_schedule_fkey" FOREIGN KEY ("scheduleId", "userId", "routineId") REFERENCES "training_schedules"("id", "userId", "routineId") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "training_occurrences_id_userId_key" ON "training_occurrences"("id", "userId");
CREATE UNIQUE INDEX "training_occurrences_routineId_originalDate_key" ON "training_occurrences"("routineId", "originalDate");
CREATE UNIQUE INDEX "training_occurrences_active_date_key" ON "training_occurrences"("routineId", "scheduledDate") WHERE NOT "cancelled";
CREATE INDEX "training_occurrences_userId_scheduledDate_idx" ON "training_occurrences"("userId", "scheduledDate");
