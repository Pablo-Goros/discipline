"use server";

import { revalidatePath } from "next/cache";
import { dateForTaskDatabase } from "@/lib/tasks";
import { validatePlanSelection } from "@/lib/plans";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";

function planDate(value: FormDataEntryValue | null): string {
  const date = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Choose a valid plan date.");
  return date;
}

export async function saveDailyPlan(formData: FormData) {
  const user = await requireOnboardedUser();
  const plannedFor = planDate(formData.get("plannedFor"));
  const mustTaskId = String(formData.get("mustTaskId") ?? "") || null;
  const shouldTaskIds = validatePlanSelection(
    mustTaskId,
    formData.getAll("shouldTaskIds").map(String),
  );
  const selectedIds = [...(mustTaskId ? [mustTaskId] : []), ...shouldTaskIds];
  if (selectedIds.length) {
    const selectable = await prisma.task.findMany({
      where: {
        id: { in: selectedIds },
        userId: user.id,
        deletedAt: null,
        completedAt: null,
      },
      select: { id: true },
    });
    if (selectable.length !== selectedIds.length)
      throw new Error("Plans can only include active, uncompleted tasks.");
  }

  await prisma.$transaction(async (transaction) => {
    const existing = await transaction.dailyPlan.findUnique({
      where: {
        userId_plannedFor: {
          userId: user.id,
          plannedFor: dateForTaskDatabase(plannedFor)!,
        },
      },
      select: { id: true },
    });
    if (!mustTaskId && shouldTaskIds.length === 0) {
      if (existing) await transaction.dailyPlan.delete({ where: { id: existing.id } });
      return;
    }
    const plan = await transaction.dailyPlan.upsert({
      where: {
        userId_plannedFor: {
          userId: user.id,
          plannedFor: dateForTaskDatabase(plannedFor)!,
        },
      },
      create: {
        userId: user.id,
        plannedFor: dateForTaskDatabase(plannedFor)!,
        mustTaskId,
      },
      update: { mustTaskId },
    });
    await transaction.dailyPlanShould.deleteMany({ where: { dailyPlanId: plan.id } });
    if (shouldTaskIds.length)
      await transaction.dailyPlanShould.createMany({
        data: shouldTaskIds.map((taskId, index) => ({
          dailyPlanId: plan.id,
          taskId,
          position: index + 1,
        })),
      });
  });
  revalidatePath("/home");
  revalidatePath("/plan");
}
