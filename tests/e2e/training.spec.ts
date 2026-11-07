import { test, expect } from "./fixtures/authenticated";

test("exercises retain identity across ordered routines and renames", async ({
  page,
}) => {
  await page.goto("/training");
  await expect(
    page.getByRole("heading", { name: "Training", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "New exercise", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Squat");
  await page.getByRole("button", { name: "Create exercise", exact: true }).click();
  await expect(page.getByText("Squat", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Strength A");
  await page
    .getByLabel("Choose exercise")
    .selectOption({ label: "Squat · repetitions" });
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Strength A", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Rename Squat", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Back squat");
  await page.getByRole("button", { name: "Save exercise", exact: true }).click();
  await expect(page.getByText("Back squat", { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Strength A", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Back squat", { exact: true }).first()).toBeVisible();
});

test("ordered routines can be edited and archived without losing their exercises", async ({
  page,
}) => {
  await page.goto("/training");
  for (const [name, measurement] of [
    ["Squat", "REPETITIONS"],
    ["Plank", "SECONDS"],
  ]) {
    await page.getByRole("button", { name: "New exercise", exact: true }).click();
    await page.getByLabel("Exercise name", { exact: true }).fill(name!);
    await page.getByLabel("Measurement", { exact: true }).selectOption(measurement!);
    await page.getByRole("button", { name: "Create exercise", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Mixed session");
  for (const label of ["Squat · repetitions", "Plank · seconds"]) {
    await page.getByLabel("Choose exercise").selectOption({ label });
    await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  }
  await page.getByRole("button", { name: "Move exercise 2 up", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  const routine = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: "Mixed session" }) });
  await expect(routine.getByRole("listitem")).toHaveText(["Plank", "Squat"]);
  await page.getByRole("button", { name: "Edit Mixed session", exact: true }).click();
  await page.getByRole("button", { name: "Remove exercise 2", exact: true }).click();
  await page.getByRole("button", { name: "Save routine", exact: true }).click();
  await expect(routine.getByRole("listitem")).toHaveText(["Plank"]);
  await page.getByRole("button", { name: "Edit Mixed session", exact: true }).click();
  await page.getByRole("button", { name: "Archive routine", exact: true }).click();
  await expect(routine.getByText("Archived", { exact: true })).toBeVisible();
  await page.reload();
  await expect(routine.getByRole("listitem")).toHaveText(["Plank"]);
  await expect(
    page.getByRole("button", { name: "Rename Squat", exact: true }),
  ).toBeVisible();
});
