"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";
import { trainingWeekStart } from "@/lib/training-consistency";
import { scheduleDate } from "@/lib/training-schedule";

export async function saveTrainingGoal(form: FormData) {
  const user = await requireOnboardedUser();
  const parsed = z
    .string()
    .regex(/^\d+$/)
    .pipe(z.coerce.number<string>().int().positive().max(2147483647))
    .safeParse(form.get("target"));
  if (!parsed.success) throw new Error("Enter a positive whole-number weekly goal.");
  const effectiveWeek = scheduleDate(
    trainingWeekStart(localCalendarDate(user.timezone!)),
  );
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${user.id} FOR UPDATE`;
    await tx.trainingGoal.upsert({
      where: { userId_effectiveWeek: { userId: user.id, effectiveWeek } },
      create: { userId: user.id, effectiveWeek, target: parsed.data },
      update: { target: parsed.data },
    });
  });
  revalidatePath("/training");
}
