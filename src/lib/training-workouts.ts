import type { Prisma } from "@/generated/prisma/client";
import type { WorkoutEditorData } from "@/lib/training";

export const workoutEditorInclude = {
  occurrence: true,
  exercises: {
    orderBy: { position: "asc" },
    include: { sets: { orderBy: { position: "asc" } } },
  },
} as const;

export function workoutEditorData(
  workout: Prisma.WorkoutGetPayload<{ include: typeof workoutEditorInclude }>,
): WorkoutEditorData {
  return {
    id: workout.id,
    revision: workout.revision,
    trainingOn: workout.trainingOn.toISOString().slice(0, 10),
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      measurement: exercise.measurement,
      sets: exercise.sets.map((set) => ({
        value: String(set.value),
        weightKg: String(set.weightKg),
      })),
    })),
  };
}
