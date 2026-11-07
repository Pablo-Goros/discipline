CREATE TABLE workout_sets (
  id TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "workoutExerciseId" TEXT NOT NULL,
  position INTEGER NOT NULL CHECK (position >= 0),
  value INTEGER NOT NULL CHECK (value > 0),
  "weightKg" DECIMAL(9,2) NOT NULL DEFAULT 0 CHECK ("weightKg" >= 0),
  UNIQUE("workoutExerciseId", position),
  FOREIGN KEY ("workoutExerciseId", "userId") REFERENCES workout_exercises(id, "userId") ON DELETE CASCADE
);
