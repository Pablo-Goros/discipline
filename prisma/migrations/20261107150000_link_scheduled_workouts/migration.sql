ALTER TABLE workouts ADD COLUMN "occurrenceId" TEXT;
CREATE UNIQUE INDEX "training_occurrences_id_userId_routineId_key" ON training_occurrences(id, "userId", "routineId");
CREATE UNIQUE INDEX "workouts_occurrenceId_key" ON workouts("occurrenceId");
CREATE UNIQUE INDEX "workouts_occurrenceId_userId_routineId_key" ON workouts("occurrenceId", "userId", "routineId");
ALTER TABLE workouts ADD CONSTRAINT "workouts_occurrenceId_userId_routineId_fkey"
  FOREIGN KEY ("occurrenceId", "userId", "routineId") REFERENCES training_occurrences(id, "userId", "routineId") ON DELETE NO ACTION;
