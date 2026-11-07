CREATE TYPE "WorkoutStatus" AS ENUM ('DRAFT', 'COMPLETED');
CREATE TABLE workouts (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "routineId" TEXT NOT NULL,
  "routineName" VARCHAR(100) NOT NULL,
  "trainingOn" DATE NOT NULL,
  status "WorkoutStatus" NOT NULL DEFAULT 'DRAFT',
  revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  UNIQUE(id, "userId"),
  FOREIGN KEY ("routineId", "userId") REFERENCES routines(id, "userId") ON DELETE CASCADE
);
CREATE UNIQUE INDEX workouts_one_draft_per_account ON workouts("userId") WHERE status = 'DRAFT';
CREATE INDEX "workouts_userId_status_trainingOn_idx" ON workouts("userId", status, "trainingOn");
CREATE TABLE workout_exercises (
  id TEXT PRIMARY KEY, "userId" TEXT NOT NULL, "workoutId" TEXT NOT NULL, "exerciseId" TEXT NOT NULL,
  name VARCHAR(100) NOT NULL, measurement "ExerciseMeasurement" NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 0),
  UNIQUE(id, "userId"), UNIQUE("workoutId", position),
  FOREIGN KEY ("workoutId", "userId") REFERENCES workouts(id, "userId") ON DELETE CASCADE,
  FOREIGN KEY ("exerciseId", "userId") REFERENCES exercises(id, "userId") ON DELETE CASCADE
);
CREATE INDEX "workout_exercises_exerciseId_userId_idx" ON workout_exercises("exerciseId", "userId");
