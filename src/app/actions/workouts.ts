"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { trainingDate } from "@/lib/training";

export async function startWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const routineId = String(form.get("routineId") ?? "");
  const trainingOn = trainingDate(form.get("trainingOn"), user.timezone!);
  const workout = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const existing = await tx.workout.findFirst({
      where: { userId: user.id, status: "DRAFT" },
    });
    if (existing) return existing;
    const locked = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM routines WHERE id = ${routineId} AND "userId" = ${user.id} AND "archivedAt" IS NULL FOR UPDATE`;
    if (!locked.length) throw new Error("Active routine not found.");
    const routine = await tx.routine.findUniqueOrThrow({
      where: { id: routineId },
      include: {
        exercises: { orderBy: { position: "asc" }, include: { exercise: true } },
      },
    });
    if (!routine.exercises.length)
      throw new Error("Add an exercise to this routine before starting.");
    return tx.workout.create({
      data: {
        userId: user.id,
        routineId,
        routineName: routine.name,
        trainingOn: new Date(`${trainingOn}T00:00:00.000Z`),
        exercises: {
          create: routine.exercises.map((entry) => ({
            userId: user.id,
            exerciseId: entry.exerciseId,
            name: entry.exercise.name,
            measurement: entry.exercise.measurement,
            position: entry.position,
          })),
        },
      },
    });
  });
  revalidatePath("/training");
  redirect(`/training/workouts/${workout.id}`);
}

export async function discardWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const id = String(form.get("id") ?? "");
  await prisma.$transaction(async (tx) => {
    const workout = await tx.workout.findFirst({
      where: { id, userId: user.id, status: "DRAFT" },
    });
    if (!workout) throw new Error("Workout draft not found.");
    await tx.$queryRaw`SELECT id FROM routines WHERE id = ${workout.routineId} AND "userId" = ${user.id} FOR UPDATE`;
    const result = await tx.workout.deleteMany({
      where: { id, userId: user.id, status: "DRAFT" },
    });
    if (!result.count)
      throw new Error(
        "This workout is no longer a draft. Reload to see its latest state.",
      );
  });
  revalidatePath("/training");
  redirect("/training");
}
