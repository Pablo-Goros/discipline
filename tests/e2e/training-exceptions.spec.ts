import { test, expect } from "./fixtures/authenticated";

test("move and skip preserve occurrence identity through recurring changes", async ({
  page,
}) => {
  await page.goto("/training");
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Exception plan");
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await page
    .getByRole("button", { name: "Schedule Exception plan", exact: true })
    .click();
  await page.getByLabel("Monday", { exact: true }).check();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const section = page.getByRole("region", { name: "Scheduled workouts", exact: true });
  const first = section.getByRole("listitem").first();
  const original = await first.locator("time").getAttribute("datetime");
  const secondDate = await section
    .getByRole("listitem")
    .nth(1)
    .locator("time")
    .getAttribute("datetime");
  await first.getByRole("button", { name: /^Change / }).click();
  await page.getByLabel("Scheduled date", { exact: true }).fill(secondDate!);
  await page.getByRole("button", { name: "Move workout", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "already has a scheduled workout",
  );
  const destination = new Date(`${original}T00:00:00Z`);
  destination.setUTCDate(destination.getUTCDate() + 1);
  const movedDate = destination.toISOString().slice(0, 10);
  await page.getByLabel("Scheduled date", { exact: true }).fill(movedDate);
  await page.getByRole("button", { name: "Move workout", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    section.getByText(`Moved from ${original}`, { exact: true }),
  ).toBeVisible();
  await section
    .getByRole("button", {
      name: `Change Exception plan on ${secondDate}`,
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Skip workout", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Schedule Exception plan", exact: true })
    .click();
  await page.getByLabel("Monday", { exact: true }).uncheck();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(section.getByRole("listitem")).toHaveCount(2);
  await expect(
    section.getByText(`Moved from ${original}`, { exact: true }),
  ).toBeVisible();
  await expect(section.getByText(/Skipped/)).toBeVisible();
  await expect(section.locator(`time[datetime="${movedDate}"]`)).toHaveCount(1);
  await expect(section.locator(`time[datetime="${original}"]`)).toHaveCount(0);
});
