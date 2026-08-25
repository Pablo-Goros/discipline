"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireOnboardedUser } from "@/lib/session";
import { dateForTaskDatabase } from "@/lib/tasks";
import { taskInputSchema } from "@/lib/validation";

function taskInput(formData: FormData) {
  const parsed = taskInputSchema.safeParse({
    title: formData.get("title"),
    scheduledFor: formData.get("scheduledFor") || undefined,
    scheduledTime: formData.get("scheduledTime") || undefined,
  });
  if (!parsed.success)
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid task.");
  if (parsed.data.scheduledTime && !parsed.data.scheduledFor) {
    throw new Error("Choose a date before adding a time.");
  }
  return parsed.data;
}

function revalidateTasks() {
  revalidatePath("/tasks");
  revalidatePath("/home");
}

export async function createTask(formData: FormData) {
  const user = await requireOnboardedUser();
  const input = taskInput(formData);
  await prisma.task.create({
    data: {
      userId: user.id,
      title: input.title,
      scheduledFor: dateForTaskDatabase(input.scheduledFor ?? null),
      scheduledTime: input.scheduledTime ?? null,
    },
  });
  revalidateTasks();
  redirect("/tasks");
}

export async function updateTask(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  const input = taskInput(formData);
  const result = await prisma.task.updateMany({
    where: { id, userId: user.id, deletedAt: null },
    data: {
      title: input.title,
      scheduledFor: dateForTaskDatabase(input.scheduledFor ?? null),
      scheduledTime: input.scheduledTime ?? null,
    },
  });
  if (result.count !== 1) throw new Error("Task not found.");
  revalidateTasks();
}

export async function completeTask(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  await prisma.task.updateMany({
    where: { id, userId: user.id, deletedAt: null, completedAt: null },
    data: { completedAt: new Date() },
  });
  revalidateTasks();
}

export async function reopenTask(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  await prisma.task.updateMany({
    where: { id, userId: user.id, deletedAt: null },
    data: { completedAt: null },
  });
  revalidateTasks();
}

export async function deleteTask(formData: FormData) {
  const user = await requireOnboardedUser();
  const id = String(formData.get("id") ?? "");
  await prisma.task.updateMany({
    where: { id, userId: user.id, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  revalidateTasks();
}
