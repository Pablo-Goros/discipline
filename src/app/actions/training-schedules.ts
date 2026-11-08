"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";
import { addScheduleDays, scheduleDate } from "@/lib/training-schedule";
import {
  expandRoutineSchedule,
  stopRoutineSchedule,
} from "@/lib/training-schedules-db";

export async function saveTrainingSchedule(form: FormData) {
  const user = await requireOnboardedUser();
  const routineId = z.string().min(1).parse(form.get("routineId"));
  const weekdays = [
    ...new Set(
      z
        .array(z.coerce.number().int().min(0).max(6))
        .max(7)
        .parse(form.getAll("weekdays")),
    ),
  ];
  const today = localCalendarDate(user.timezone!);
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const rows = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM routines WHERE id = ${routineId} AND "userId" = ${user.id} AND "archivedAt" IS NULL FOR UPDATE`;
    if (!rows.length) throw new Error("Active routine not found.");
    await stopRoutineSchedule(tx, user.id, routineId, today);
    if (weekdays.length) {
      await tx.trainingSchedule.create({
        data: { userId: user.id, routineId, weekdays, startsOn: scheduleDate(today) },
      });
      await expandRoutineSchedule(tx, user.id, routineId, addScheduleDays(today, 28));
    }
  });
  revalidatePath("/training");
  revalidatePath("/home");
}

export async function moveScheduledWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const id = z.string().min(1).parse(form.get("occurrenceId"));
  const destination = String(form.get("scheduledDate") ?? "");
  const scheduledDate = scheduleDate(destination);
  try {
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
      const owned = await tx.trainingOccurrence.findFirst({
        where: { id, userId: user.id },
      });
      if (!owned) throw new Error("Scheduled workout not found.");
      const routines = await tx.$queryRaw<
        { id: string }[]
      >`SELECT id FROM routines WHERE id = ${owned.routineId} AND "userId" = ${user.id} AND "archivedAt" IS NULL FOR UPDATE`;
      if (!routines.length) throw new Error("Active routine not found.");
      const occurrence = await tx.trainingOccurrence.findFirst({
        where: { id, userId: user.id, cancelled: false },
      });
      if (!occurrence) throw new Error("Scheduled workout not found.");
      if (await tx.workout.count({ where: { occurrenceId: id, userId: user.id } }))
        throw new Error("A linked workout cannot be moved or skipped.");
      await expandRoutineSchedule(
        tx,
        user.id,
        owned.routineId,
        destination,
        destination,
      );
      const collision = await tx.trainingOccurrence.findFirst({
        where: {
          userId: user.id,
          routineId: owned.routineId,
          cancelled: false,
          scheduledDate,
          id: { not: id },
        },
      });
      if (collision)
        throw new Error("This routine already has a scheduled workout on that date.");
      await tx.trainingOccurrence.update({
        where: { id },
        data: { scheduledDate, isException: true },
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      throw new Error("This routine already has a scheduled workout on that date.");
    throw error;
  }
  revalidatePath("/training");
  revalidatePath("/home");
}

export async function skipScheduledWorkout(form: FormData) {
  const user = await requireOnboardedUser();
  const id = z.string().min(1).parse(form.get("occurrenceId"));
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    const owned = await tx.trainingOccurrence.findFirst({
      where: { id, userId: user.id },
    });
    if (!owned) throw new Error("Scheduled workout not found.");
    const routines = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM routines WHERE id = ${owned.routineId} AND "userId" = ${user.id} AND "archivedAt" IS NULL FOR UPDATE`;
    if (!routines.length) throw new Error("Active routine not found.");
    if (await tx.workout.count({ where: { occurrenceId: id, userId: user.id } }))
      throw new Error("A linked workout cannot be moved or skipped.");
    const result = await tx.trainingOccurrence.updateMany({
      where: { id, userId: user.id, cancelled: false },
      data: { skipped: true, isException: true },
    });
    if (!result.count) throw new Error("Scheduled workout not found.");
  });
  revalidatePath("/training");
  revalidatePath("/home");
}
