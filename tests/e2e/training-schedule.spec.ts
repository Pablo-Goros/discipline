import { test, expect } from "./fixtures/authenticated";

test("recurring plans survive reload and stop when a routine is archived", async ({
  page,
}) => {
  await page.goto("/training");
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Weekly training");
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await page
    .getByRole("button", { name: "Schedule Weekly training", exact: true })
    .click();
  for (const day of [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ])
    await page.getByLabel(day, { exact: true }).check();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  const schedule = page.getByRole("region", {
    name: "Scheduled workouts",
    exact: true,
  });
  await expect(schedule.getByRole("listitem")).toHaveCount(29);
  await page.reload();
  await expect(schedule.getByRole("listitem")).toHaveCount(29);
  await page.getByRole("button", { name: "Edit Weekly training", exact: true }).click();
  await page.getByRole("button", { name: "Archive routine", exact: true }).click();
  await expect(schedule.getByRole("listitem")).toHaveCount(0);
});

test("two routines can share dates and recurrence edits affect only future ordinary plans", async ({
  page,
}) => {
  await page.goto("/training");
  for (const name of ["Routine A", "Routine B"]) {
    await page.getByRole("button", { name: "New routine", exact: true }).click();
    await page.getByLabel("Routine name", { exact: true }).fill(name);
    await page.getByRole("button", { name: "Create routine", exact: true }).click();
    await page.getByRole("button", { name: `Schedule ${name}`, exact: true }).click();
    await page.getByLabel("Monday", { exact: true }).check();
    await page.getByLabel("Thursday", { exact: true }).check();
    await page.getByRole("button", { name: "Save schedule", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  const section = page.getByRole("region", { name: "Scheduled workouts", exact: true });
  await expect(
    section.getByRole("listitem").filter({ hasText: "Routine A" }).first(),
  ).toBeVisible();
  await expect(
    section.getByRole("listitem").filter({ hasText: "Routine B" }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Schedule Routine A", exact: true }).click();
  await page.getByLabel("Monday", { exact: true }).uncheck();
  await page.getByLabel("Thursday", { exact: true }).uncheck();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  await expect(
    section.getByRole("listitem").filter({ hasText: "Routine A" }),
  ).toHaveCount(0);
  await expect(
    section.getByRole("listitem").filter({ hasText: "Routine B" }).first(),
  ).toBeVisible();
  await page.reload();
  await expect(
    section.getByRole("listitem").filter({ hasText: "Routine A" }),
  ).toHaveCount(0);
});
