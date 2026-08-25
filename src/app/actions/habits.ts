"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dateForDatabase, isHabitEligibleOn } from "@/lib/habits";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";
import { habitInputSchema } from "@/lib/validation";

function formHabitInput(formData: FormData) {
  const parsed = habitInputSchema.safeParse({
    name: formData.get("name"),
    icon: formData.get("icon") || undefined,
    scheduleKind: formData.get("scheduleKind"),
    weekdays: formData.getAll("weekdays"),
    dayOfMonth: formData.get("dayOfMonth") || undefined,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid habit.");
  }

  return {
    ...parsed.data,
    icon: parsed.data.icon || null,
    weekdays:
      parsed.data.scheduleKind === "WEEKLY"
        ? [...new Set(parsed.data.weekdays)].sort()
        : [],
    dayOfMonth:
      parsed.data.scheduleKind === "MONTHLY" ? (parsed.data.dayOfMonth ?? null) : null,
  };
}

export async function createHabit(formData: FormData) {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before creating habits.");
  const input = formHabitInput(formData);
  const today = localCalendarDate(timezone);

  await prisma.habit.create({
    data: { ...input, userId: user.id, createdOn: dateForDatabase(today) },
  });
  revalidatePath("/home");
  revalidatePath("/habits");
  redirect("/home");
}

export async function updateHabit(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  const input = formHabitInput(formData);
  const result = await prisma.habit.updateMany({
    where: { id, userId: user.id },
    data: input,
  });
  if (result.count !== 1) throw new Error("Habit not found.");
  revalidatePath("/home");
  revalidatePath("/habits");
}

export async function deleteHabit(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  await prisma.habit.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/home");
  revalidatePath("/habits");
}

export async function completeHabit(formData: FormData) {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before completing habits.");
  const id = String(formData.get("id") ?? "");
  const today = localCalendarDate(timezone);
  const habit = await prisma.habit.findFirst({ where: { id, userId: user.id } });
  if (
    !habit ||
    !isHabitEligibleOn(
      { ...habit, createdOn: habit.createdOn.toISOString().slice(0, 10) },
      today,
    )
  ) {
    throw new Error("This habit is not eligible today.");
  }

  await prisma.habitCompletion.upsert({
    where: {
      habitId_completedOn: { habitId: habit.id, completedOn: dateForDatabase(today) },
    },
    create: { habitId: habit.id, userId: user.id, completedOn: dateForDatabase(today) },
    update: {},
  });
  revalidatePath("/home");
  revalidatePath("/habits");
}

export async function undoHabitCompletion(formData: FormData) {
  const user = await requireOnboardedUser();
  const timezone = user.timezone;
  if (!timezone) throw new Error("Confirm a timezone before undoing habits.");
  const id = String(formData.get("id") ?? "");
  const today = localCalendarDate(timezone);
  await prisma.habitCompletion.deleteMany({
    where: { habitId: id, userId: user.id, completedOn: dateForDatabase(today) },
  });
  revalidatePath("/home");
  revalidatePath("/habits");
}
