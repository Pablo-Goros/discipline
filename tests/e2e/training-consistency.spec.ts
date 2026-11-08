import { localCalendarDate } from "../../src/lib/timezone";
import { test, expect } from "./fixtures/authenticated";

test.use({ timezoneId: "Asia/Tokyo" });

test("weekly goals and completed calendar count separate actual sessions", async ({
  page,
}) => {
  await page.goto("/training");
  const consistency = page.getByRole("region", {
    name: "Training consistency",
    exact: true,
  });
  await expect(consistency.getByLabel("This week's completed workouts")).toHaveText(
    "This week: 0 completed · No goal set",
  );
  await page.getByRole("button", { name: "Set goal", exact: true }).click();
  await page.getByLabel("Weekly workout goal", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Save training goal", exact: true }).click();
  await expect(consistency.getByLabel("This week's completed workouts")).toHaveText(
    "This week: 0 completed / 2 goal",
  );
  await page.getByRole("button", { name: "New exercise", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Squat");
  await page.getByRole("button", { name: "Create exercise", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Calendar workout");
  await page
    .getByLabel("Choose exercise")
    .selectOption({ label: "Squat · repetitions" });
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  let actualDate = "";
  for (let session = 1; session <= 2; session++) {
    await page
      .getByRole("button", { name: "Start Calendar workout", exact: true })
      .click();
    actualDate = await page.getByLabel("Training date", { exact: true }).inputValue();
    expect(actualDate).toBe(localCalendarDate("America/Argentina/Buenos_Aires"));
    await page.getByRole("button", { name: "Start workout", exact: true }).click();
    await page.getByRole("button", { name: "Add set to Squat", exact: true }).click();
    await page.getByLabel("Set 1 repetitions", { exact: true }).fill("8");
    await expect(page.getByRole("status")).toHaveText("Saved");
    await page.getByRole("button", { name: "Finish workout", exact: true }).click();
    await expect(page.getByText("Completed workout", { exact: true })).toBeVisible();
    await page.goto("/training");
    await expect(consistency.getByLabel("This week's completed workouts")).toHaveText(
      `This week: ${session} completed / 2 goal`,
    );
  }
  await expect(
    consistency.getByLabel(`${actualDate}: 2 completed workouts`, { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Change goal", exact: true }).click();
  await page.getByLabel("Weekly workout goal", { exact: true }).fill("4");
  await page.getByRole("button", { name: "Save training goal", exact: true }).click();
  await page.reload();
  await expect(consistency.getByLabel("This week's completed workouts")).toHaveText(
    "This week: 2 completed / 4 goal",
  );
});
