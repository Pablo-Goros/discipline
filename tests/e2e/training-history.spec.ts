import { test, expect } from "./fixtures/authenticated";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

test("exercise history retains completed measurements and original names after renaming", async ({
  page,
  accountId,
}) => {
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.E2E_DATABASE_URL! }),
  });
  try {
    const exercise = await db.exercise.create({
      data: { userId: accountId, name: "Plank", measurement: "SECONDS" },
    });
    for (const [index, date] of ["2026-01-01", "2026-01-02"].entries()) {
      const routine = await db.routine.create({
        data: { userId: accountId, name: `Routine ${index}` },
      });
      const workout = await db.workout.create({
        data: {
          userId: accountId,
          routineId: routine.id,
          routineName: routine.name,
          trainingOn: new Date(`${date}T00:00:00Z`),
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
      const snapshot = await db.workoutExercise.create({
        data: {
          userId: accountId,
          workoutId: workout.id,
          exerciseId: exercise.id,
          name: "Plank",
          measurement: "SECONDS",
          position: 0,
        },
      });
      await db.workoutSet.create({
        data: {
          userId: accountId,
          workoutExerciseId: snapshot.id,
          position: 0,
          value: 30 + index,
          weightKg: index === 0 ? 0 : 2.5,
        },
      });
    }
    await db.exercise.update({
      where: { id: exercise.id },
      data: { name: "Forearm plank" },
    });
    await page.goto(`/training/exercises/${exercise.id}`);
    await expect(
      page.getByRole("heading", { name: "Forearm plank", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(2);
    await expect(page.getByText("Recorded as: Plank", { exact: true })).toHaveCount(2);
    await expect(page.getByText("30 seconds · 0 kg", { exact: true })).toBeVisible();
    await expect(page.getByText("31 seconds · 2.5 kg", { exact: true })).toBeVisible();
  } finally {
    await db.$disconnect();
  }
});
