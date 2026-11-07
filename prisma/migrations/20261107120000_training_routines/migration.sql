CREATE TYPE "ExerciseMeasurement" AS ENUM ('REPETITIONS', 'SECONDS');
CREATE TABLE "exercises" (
  "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" VARCHAR(100) NOT NULL CHECK (length(trim("name")) > 0),
  "measurement" "ExerciseMeasurement" NOT NULL,
  UNIQUE("id", "userId")
);
CREATE INDEX "exercises_userId_idx" ON "exercises"("userId");
CREATE TABLE "routines" (
  "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "name" VARCHAR(100) NOT NULL CHECK (length(trim("name")) > 0),
  "archivedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("id", "userId")
);
CREATE INDEX "routines_userId_idx" ON "routines"("userId");
CREATE TABLE "routine_exercises" (
  "id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "routineId" TEXT NOT NULL, "exerciseId" TEXT NOT NULL,
  "position" INTEGER NOT NULL CHECK ("position" >= 0),
  FOREIGN KEY ("routineId", "userId") REFERENCES "routines"("id", "userId") ON DELETE CASCADE,
  FOREIGN KEY ("exerciseId", "userId") REFERENCES "exercises"("id", "userId") ON DELETE CASCADE,
  UNIQUE("routineId", "position")
);
CREATE INDEX "routine_exercises_exerciseId_userId_idx" ON "routine_exercises"("exerciseId", "userId");
CREATE FUNCTION reject_exercise_measurement_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."measurement" IS DISTINCT FROM OLD."measurement" THEN
    RAISE EXCEPTION 'Exercise measurement cannot change';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER exercise_measurement_immutable BEFORE UPDATE ON exercises
FOR EACH ROW EXECUTE FUNCTION reject_exercise_measurement_change();
