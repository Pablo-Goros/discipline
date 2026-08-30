"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { localCalendarDate } from "@/lib/timezone";
import { weightEntrySchema, weightGoalSchema } from "@/lib/validation";

function refresh() {
  revalidatePath("/weight");
  revalidatePath("/home");
}
function asDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

export async function createWeightEntry(formData: FormData) {
  const user = await requireOnboardedUser();
  const parsed = weightEntrySchema.safeParse({
    recordedOn: formData.get("recordedOn"),
    weightKg: formData.get("weightKg"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success)
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid weight entry.");
  if (parsed.data.recordedOn > localCalendarDate(user.timezone!))
    throw new Error("Weight entries cannot be dated in the future.");
  try {
    await prisma.weightEntry.create({
      data: {
        userId: user.id,
        recordedOn: asDate(parsed.data.recordedOn),
        weightKg: parsed.data.weightKg,
        notes: parsed.data.notes || null,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
      throw new Error("An entry already exists for this date. Edit it instead.");
    throw error;
  }
  refresh();
}

export async function updateWeightEntry(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  const parsed = weightEntrySchema.safeParse({
    recordedOn: formData.get("recordedOn"),
    weightKg: formData.get("weightKg"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success)
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid weight entry.");
  if (parsed.data.recordedOn > localCalendarDate(user.timezone!))
    throw new Error("Weight entries cannot be dated in the future.");
  const result = await prisma.weightEntry.updateMany({
    where: { id, userId: user.id },
    data: {
      recordedOn: asDate(parsed.data.recordedOn),
      weightKg: parsed.data.weightKg,
      notes: parsed.data.notes || null,
    },
  });
  if (result.count !== 1) throw new Error("Weight entry not found.");
  refresh();
}

export async function deleteWeightEntry(formData: FormData) {
  const user = await requireOnboardedUser();
  await prisma.weightEntry.deleteMany({
    where: { id: String(formData.get("id") ?? ""), userId: user.id },
  });
  refresh();
}

export async function updateWeightGoal(formData: FormData) {
  const user = await requireOnboardedUser();
  const raw = String(formData.get("weightGoalKg") ?? "").trim();
  const parsed = weightGoalSchema.safeParse({ weightGoalKg: raw ? raw : null });
  if (!parsed.success)
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid goal.");
  await prisma.user.update({
    where: { id: user.id },
    data: { weightGoalKg: parsed.data.weightGoalKg },
  });
  refresh();
}
