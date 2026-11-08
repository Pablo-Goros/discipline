"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { localCalendarDate } from "@/lib/timezone";
import { stopRoutineSchedule } from "@/lib/training-schedules-db";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";

const nameSchema = z.string().trim().min(1, "Enter a name.").max(100);
const exerciseSchema = z.object({
  name: nameSchema,
  measurement: z.enum(["REPETITIONS", "SECONDS"]),
});
const routineSchema = z.object({
  name: nameSchema,
  exerciseIds: z.array(z.string().min(1)).max(100),
});

export async function createExercise(form: FormData) {
  const user = await requireOnboardedUser();
  const data = exerciseSchema.parse({
    name: form.get("name"),
    measurement: form.get("measurement"),
  });
  await prisma.exercise.create({ data: { ...data, userId: user.id } });
  revalidatePath("/training");
  revalidatePath("/home");
}

export async function renameExercise(form: FormData) {
  const user = await requireOnboardedUser();
  if (form.has("measurement"))
    throw new Error("Exercise measurement cannot change. Create a new exercise.");
  const name = nameSchema.parse(form.get("name"));
  const result = await prisma.exercise.updateMany({
    where: { id: String(form.get("id") ?? ""), userId: user.id },
    data: { name },
  });
  if (!result.count) throw new Error("Exercise not found.");
  revalidatePath("/training");
  revalidatePath("/home");
}

export async function saveRoutine(form: FormData) {
  const user = await requireOnboardedUser();
  const id = String(form.get("id") ?? "");
  const data = routineSchema.parse({
    name: form.get("name"),
    exerciseIds: form.getAll("exerciseIds"),
  });
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    if (id) {
      const rows = await tx.$queryRaw<
        { id: string }[]
      >`SELECT id FROM routines WHERE id = ${id} AND "userId" = ${user.id} AND "archivedAt" IS NULL FOR UPDATE`;
      if (!rows.length) throw new Error("Active routine not found.");
      if (
        await tx.workout.count({
          where: { routineId: id, userId: user.id, status: "DRAFT" },
        })
      )
        throw new Error("Resume or discard the workout before editing its routine.");
    }
    const owned = await tx.exercise.count({
      where: { id: { in: data.exerciseIds }, userId: user.id },
    });
    if (owned !== new Set(data.exerciseIds).size)
      throw new Error("Exercise not found.");
    const routine = id
      ? await tx.routine.update({ where: { id }, data: { name: data.name } })
      : await tx.routine.create({ data: { name: data.name, userId: user.id } });
    await tx.routineExercise.deleteMany({
      where: { routineId: routine.id, userId: user.id },
    });
    await tx.routineExercise.createMany({
      data: data.exerciseIds.map((exerciseId, position) => ({
        routineId: routine.id,
        userId: user.id,
        exerciseId,
        position,
      })),
    });
  });
  revalidatePath("/training");
  revalidatePath("/home");
}

export async function archiveRoutine(form: FormData) {
  const user = await requireOnboardedUser();
  const id = String(form.get("id") ?? "");
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const rows = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM routines WHERE id = ${id} AND "userId" = ${user.id} FOR UPDATE`;
    if (!rows.length) throw new Error("Routine not found.");
    if (
      await tx.workout.count({
        where: { routineId: id, userId: user.id, status: "DRAFT" },
      })
    )
      throw new Error("Resume or discard the workout before archiving its routine.");
    await stopRoutineSchedule(tx, user.id, id, localCalendarDate(user.timezone!), true);
    await tx.routine.update({ where: { id }, data: { archivedAt: new Date() } });
  });
  revalidatePath("/training");
  revalidatePath("/home");
}
