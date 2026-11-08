import { test, expect } from "./fixtures/authenticated";

test("a moved plan links once across devices and releases on discard or deletion", async ({
  page,
  browser,
  context,
}) => {
  await page.goto("/training");
  await page.getByRole("button", { name: "New exercise", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Squat");
  await page.getByRole("button", { name: "Create exercise", exact: true }).click();
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Linked strength");
  await page
    .getByLabel("Choose exercise")
    .selectOption({ label: "Squat · repetitions" });
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await page
    .getByRole("button", { name: "Schedule Linked strength", exact: true })
    .click();
  await page.getByLabel("Monday", { exact: true }).check();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  const schedule = page.getByRole("region", {
    name: "Scheduled workouts",
    exact: true,
  });
  const original = await schedule.locator("time").first().getAttribute("datetime");
  const moved = new Date(`${original}T00:00:00Z`);
  moved.setUTCDate(moved.getUTCDate() + 1);
  const date = moved.toISOString().slice(0, 10);
  await schedule
    .getByRole("button", { name: /^Change / })
    .first()
    .click();
  await page.getByLabel("Scheduled date", { exact: true }).fill(date);
  await page.getByRole("button", { name: "Move workout", exact: true }).click();
  const occurrence = schedule
    .getByRole("listitem")
    .filter({ has: page.locator(`time[datetime="${date}"]`) });
  const other = await browser.newContext({
    storageState: await context.storageState(),
  });
  try {
    const second = await other.newPage();
    await second.goto("/training");
    const secondOccurrence = second
      .getByRole("region", { name: "Scheduled workouts", exact: true })
      .getByRole("listitem")
      .filter({ has: second.locator(`time[datetime="${date}"]`) });
    await occurrence
      .getByRole("button", { name: "Start workout", exact: true })
      .click();
    await secondOccurrence
      .getByRole("button", { name: "Start workout", exact: true })
      .click();
    await Promise.all([
      page
        .getByRole("button", { name: "Start scheduled workout", exact: true })
        .click(),
      second
        .getByRole("button", { name: "Start scheduled workout", exact: true })
        .click(),
    ]);
    await expect(page).toHaveURL(/\/training\/workouts\//);
    await expect(second).toHaveURL(page.url());
    await expect(
      page.getByText(`Scheduled date: ${date} (moved from ${original})`, {
        exact: true,
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Discard workout", exact: true }).click();
    await page.getByRole("button", { name: "Confirm discard", exact: true }).click();
    await expect(
      occurrence.getByRole("button", { name: "Start workout", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Start Linked strength", exact: true })
      .click();
    await page
      .getByLabel("Scheduled workout (optional)", { exact: true })
      .selectOption({ label: `${date} · Linked strength` });
    await page.getByLabel("Training date", { exact: true }).fill("2026-01-01");
    await page.getByRole("button", { name: "Start workout", exact: true }).click();
    await page.getByRole("button", { name: "Add set to Squat", exact: true }).click();
    await page.getByLabel("Set 1 repetitions", { exact: true }).fill("5");
    await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
    await page.getByRole("button", { name: "Finish workout", exact: true }).click();
    await expect(page.getByText("Completed workout", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Training date: 2026-01-01", { exact: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to Training", exact: true }).click();
    await expect(occurrence.getByText(/Completed/)).toBeVisible();
    await expect(occurrence.getByRole("button", { name: /^Change / })).toHaveCount(0);
    await occurrence.getByRole("link", { name: "View workout", exact: true }).click();
    await page
      .getByRole("button", { name: "Delete completed workout", exact: true })
      .click();
    await page.getByRole("button", { name: "Confirm deletion", exact: true }).click();
    await expect(
      occurrence.getByRole("button", { name: "Start workout", exact: true }),
    ).toBeVisible();
    await page.reload();
    await expect(
      occurrence.getByRole("link", { name: "View workout", exact: true }),
    ).toHaveCount(0);
  } finally {
    await other.close();
  }
});
