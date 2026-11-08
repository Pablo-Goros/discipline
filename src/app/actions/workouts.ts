"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import {
  trainingDate,
  workoutChangesSchema,
  completedWorkoutChangesSchema,
  type WorkoutSaveResult,
} from "@/lib/training";
import { workoutEditorData, workoutEditorInclude } from "@/lib/training-workouts";

export async function startWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const routineId = String(form.get("routineId") ?? "");
  const trainingOn = trainingDate(form.get("trainingOn"), user.timezone!);
  const occurrenceId = String(form.get("occurrenceId") ?? "") || null;
  const workout = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const locked = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM routines WHERE id = ${routineId} AND "userId" = ${user.id} FOR UPDATE`;
    if (!locked.length) throw new Error("Routine not found.");
    const routine = await tx.routine.findUniqueOrThrow({
      where: { id: routineId },
      include: {
        exercises: { orderBy: { position: "asc" }, include: { exercise: true } },
      },
    });
    if (occurrenceId) {
      const occurrence = await tx.trainingOccurrence.findFirst({
        where: { id: occurrenceId, userId: user.id, routineId },
        include: { workout: true },
      });
      if (!occurrence)
        throw new Error("Scheduled workout does not belong to this routine.");
      if (occurrence.workout) return occurrence.workout;
      if (occurrence.skipped || occurrence.cancelled)
        throw new Error("Skipped or cancelled workouts cannot be started.");
    }
    if (routine.archivedAt) throw new Error("Archived routines cannot start workouts.");
    const existing = await tx.workout.findFirst({
      where: { userId: user.id, status: "DRAFT" },
    });
    if (existing) return existing;
    if (!routine.exercises.length)
      throw new Error("Add an exercise to this routine before starting.");
    return tx.workout.create({
      data: {
        userId: user.id,
        routineId,
        routineName: routine.name,
        occurrenceId,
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
  revalidatePath("/home");
  redirect(`/training/workouts/${workout.id}`);
}

export async function discardWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const id = String(form.get("id") ?? "");
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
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
  revalidatePath("/home");
  redirect("/training");
}

export async function readWorkoutDraft(id: string): Promise<WorkoutSaveResult> {
  const user = await requireOnboardedUser();
  const workout = await prisma.workout.findFirst({
    where: { id, userId: user.id, status: "DRAFT" },
    include: workoutEditorInclude,
  });
  if (!workout)
    return {
      status: "unavailable",
      message: "This draft is no longer available. Return to Training.",
    };
  return { status: "saved", workout: workoutEditorData(workout) };
}

async function saveWorkoutChanges(
  id: string,
  expectedRevision: number,
  input: unknown,
  state: "DRAFT" | "COMPLETED",
): Promise<WorkoutSaveResult> {
  const user = await requireOnboardedUser();
  const parsed = (
    state === "COMPLETED" ? completedWorkoutChangesSchema : workoutChangesSchema
  ).safeParse(input);
  if (!parsed.success)
    return {
      status: "invalid",
      message: parsed.error.issues[0]?.message ?? "Check your set values.",
    };
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0)
    return { status: "invalid", message: "Invalid workout revision." };
  let date: string;
  try {
    date = trainingDate(parsed.data.trainingOn, user.timezone!);
  } catch (error) {
    return {
      status: "invalid",
      message: error instanceof Error ? error.message : "Invalid training date.",
    };
  }
  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM workouts WHERE id = ${id} AND "userId" = ${user.id} FOR UPDATE`;
      const workout = await tx.workout.findFirst({
        where: { id, userId: user.id, status: state },
        include: workoutEditorInclude,
      });
      if (!workout)
        return {
          status: "unavailable",
          message: "This workout is finished or discarded. Return to Training.",
        } as const;
      if (workout.revision !== expectedRevision)
        return { status: "conflict", workout: workoutEditorData(workout) } as const;
      if (
        parsed.data.exercises.length !== workout.exercises.length ||
        parsed.data.exercises.some(
          (exercise, index) => exercise.id !== workout.exercises[index]?.id,
        )
      )
        return {
          status: "invalid",
          message: "The workout exercise list and order cannot change.",
        } as const;
      await tx.workout.update({
        where: { id },
        data: {
          trainingOn: new Date(`${date}T00:00:00.000Z`),
          revision: { increment: 1 },
        },
      });
      await tx.workoutSet.deleteMany({
        where: { userId: user.id, exercise: { workoutId: id } },
      });
      await tx.workoutSet.createMany({
        data: parsed.data.exercises.flatMap((exercise) =>
          exercise.sets.map((set, position) => ({
            userId: user.id,
            workoutExerciseId: exercise.id,
            position,
            value: set.value,
            weightKg: set.weightKg,
          })),
        ),
      });
      const saved = await tx.workout.findUniqueOrThrow({
        where: { id },
        include: workoutEditorInclude,
      });
      return { status: "saved", workout: workoutEditorData(saved) } as const;
    });
    if (result.status === "saved") {
      revalidatePath("/training");
      revalidatePath("/home");
      revalidatePath(`/training/workouts/${id}`);
    }
    return result;
  } catch {
    return {
      status: "failed",
      message:
        "Unable to save. Your unsaved values are still here. Retry when connected.",
    };
  }
}

export async function saveWorkoutDraft(
  id: string,
  expectedRevision: number,
  input: unknown,
): Promise<WorkoutSaveResult> {
  return saveWorkoutChanges(id, expectedRevision, input, "DRAFT");
}

export async function correctCompletedWorkout(
  id: string,
  expectedRevision: number,
  input: unknown,
): Promise<WorkoutSaveResult> {
  return saveWorkoutChanges(id, expectedRevision, input, "COMPLETED");
}

export async function readCompletedWorkout(id: string): Promise<WorkoutSaveResult> {
  const user = await requireOnboardedUser();
  const workout = await prisma.workout.findFirst({
    where: { id, userId: user.id, status: "COMPLETED" },
    include: workoutEditorInclude,
  });
  if (!workout)
    return {
      status: "unavailable",
      message: "This completed workout is no longer available. Return to Training.",
    };
  return { status: "saved", workout: workoutEditorData(workout) };
}

export async function deleteCompletedWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const id = String(form.get("id") ?? "");
  const revision = Number(form.get("revision"));
  if (!Number.isSafeInteger(revision) || revision < 0)
    throw new Error("Invalid workout revision.");
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const reference = await tx.workout.findFirst({
      where: { id, userId: user.id },
      select: { routineId: true },
    });
    if (!reference) return;
    await tx.$queryRaw`SELECT id FROM routines WHERE id = ${reference.routineId} AND "userId" = ${user.id} FOR UPDATE`;
    await tx.$queryRaw`SELECT id FROM workouts WHERE id = ${id} AND "userId" = ${user.id} FOR UPDATE`;
    const workout = await tx.workout.findFirst({ where: { id, userId: user.id } });
    if (!workout) return;
    if (workout.status !== "COMPLETED")
      throw new Error("Only completed workouts can be deleted here.");
    if (workout.revision !== revision)
      throw new Error(
        "This workout changed on another device. Reload and review before deleting.",
      );
    await tx.workout.delete({ where: { id } });
  });
  revalidatePath("/training");
  revalidatePath("/home");
  revalidatePath(`/training/workouts/${id}`);
  redirect("/training");
}
export async function finishWorkout(
  id: string,
  expectedRevision: number,
): Promise<WorkoutSaveResult | { status: "completed" }> {
  const user = await requireOnboardedUser();
  if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0)
    return { status: "invalid", message: "Invalid workout revision." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
      const reference = await tx.workout.findFirst({
        where: { id, userId: user.id },
        select: { routineId: true },
      });
      if (!reference)
        return {
          status: "unavailable",
          message: "Workout not found. Return to Training.",
        } as const;
      await tx.$queryRaw`SELECT id FROM routines WHERE id = ${reference.routineId} AND "userId" = ${user.id} FOR UPDATE`;
      await tx.$queryRaw`SELECT id FROM workouts WHERE id = ${id} AND "userId" = ${user.id} FOR UPDATE`;
      const workout = await tx.workout.findFirst({
        where: { id, userId: user.id },
        include: workoutEditorInclude,
      });
      if (!workout)
        return {
          status: "unavailable",
          message: "Workout not found. Return to Training.",
        } as const;
      if (workout.status === "COMPLETED") return { status: "completed" } as const;
      if (workout.revision !== expectedRevision)
        return { status: "conflict", workout: workoutEditorData(workout) } as const;
      const data = workoutEditorData(workout);
      const parsed = workoutChangesSchema.safeParse(data);
      if (
        !parsed.success ||
        !data.exercises.some((exercise) => exercise.sets.length > 0)
      )
        return {
          status: "invalid",
          message: "Record at least one valid set before finishing.",
        } as const;
      trainingDate(data.trainingOn, user.timezone!);
      await tx.workout.update({
        where: { id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          revision: { increment: 1 },
        },
      });
      return { status: "completed" } as const;
    });
    if (result.status === "completed") {
      revalidatePath("/training");
      revalidatePath("/home");
      revalidatePath(`/training/workouts/${id}`);
    }
    return result;
  } catch {
    return {
      status: "failed",
      message:
        "Unable to finish. Retry when connected; your saved workout is retained.",
    };
  }
}
