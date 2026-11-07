import { prisma } from "@/lib/prisma";
import type { ExerciseResult } from "@/lib/training-history";

/** Only completed, owned actual records; no duplicate performance storage. */
export async function readExerciseHistory(
  userId: string,
  exerciseId: string,
): Promise<ExerciseResult[]> {
  const records = await prisma.workoutExercise.findMany({
    where: {
      userId,
      exerciseId,
      workout: { userId, status: "COMPLETED" },
      sets: { some: {} },
    },
    include: { workout: true, sets: { orderBy: { position: "asc" } } },
    orderBy: [
      { workout: { trainingOn: "desc" } },
      { workoutId: "desc" },
      { position: "asc" },
    ],
  });
  return records.map((record) => ({
    workoutId: record.workoutId,
    trainingOn: record.workout.trainingOn.toISOString().slice(0, 10),
    routineName: record.workout.routineName,
    exerciseName: record.name,
    measurement: record.measurement,
    sets: record.sets.map((set) => ({
      value: set.value,
      weightKg: String(set.weightKg),
    })),
  }));
}
