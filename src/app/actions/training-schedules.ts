"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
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
