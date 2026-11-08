import { test, expect } from "./fixtures/authenticated";
import { localCalendarDate } from "../../src/lib/timezone";
import { addScheduleDays, scheduleDate } from "../../src/lib/training-schedule";
import type { Page } from "@playwright/test";

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

async function planRoutine(page: Page) {
  await page.goto("/training");
  await page.getByRole("button", { name: "New exercise", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Squat");
  await page.getByRole("button", { name: "Create exercise", exact: true }).click();
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Today's strength");
  await page
    .getByLabel("Choose exercise")
    .selectOption({ label: "Squat · repetitions" });
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await page
    .getByRole("button", { name: "Schedule Today's strength", exact: true })
    .click();
  const today = localCalendarDate("America/Argentina/Buenos_Aires");
  await page
    .getByLabel(weekdays[scheduleDate(today).getUTCDay()]!, { exact: true })
    .check();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  return today;
}

test.use({ timezoneId: "Asia/Tokyo" });

test("Today offers Start, Resume and View for the same scheduled occurrence across devices", async ({
  page,
  browser,
  context,
}) => {
  const today = await planRoutine(page);
  await page.goto("/home");
  const section = page.getByRole("region", { name: "Today's workouts", exact: true });
  await expect(section.getByRole("listitem")).toHaveCount(1);
  await expect(section.getByText("Planned", { exact: true })).toBeVisible();
  const other = await browser.newContext({
    storageState: await context.storageState(),
    timezoneId: "Pacific/Honolulu",
  });
  try {
    const second = await other.newPage();
    await second.goto(new URL("/home", page.url()).toString());
    const secondSection = second.getByRole("region", {
      name: "Today's workouts",
      exact: true,
    });
    await expect(
      secondSection.getByRole("button", { name: "Start workout", exact: true }),
    ).toBeVisible();
    await section.getByRole("button", { name: "Start workout", exact: true }).click();
    await page
      .getByLabel("Training date", { exact: true })
      .fill(addScheduleDays(today, -1));
    await page
      .getByRole("button", { name: "Start scheduled workout", exact: true })
      .click();
    await expect(page).toHaveURL(/\/training\/workouts\//);
    await second.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(
      secondSection.getByRole("link", { name: "Resume workout", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Add set to Squat", exact: true }).click();
    await page.getByLabel("Set 1 repetitions", { exact: true }).fill("8");
    await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
    await page.getByRole("button", { name: "Finish workout", exact: true }).click();
    await expect(page.getByText("Completed workout", { exact: true })).toBeVisible();
    await expect(
      page.getByText(`Training date: ${addScheduleDays(today, -1)}`, { exact: true }),
    ).toBeVisible();
    await second.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(secondSection.getByText("Completed", { exact: true })).toBeVisible();
    await expect(
      secondSection.getByRole("link", { name: "View workout", exact: true }),
    ).toBeVisible();
    await expect(
      secondSection.getByRole("button", { name: "Start workout", exact: true }),
    ).toHaveCount(0);
    await expect(
      second.getByRole("heading", { name: "Training consistency", exact: true }),
    ).toHaveCount(0);
    await expect(
      second.getByRole("heading", { name: "Today's habits", exact: true }),
    ).toBeVisible();
    await expect(
      second.getByRole("heading", { name: "Weight", exact: true }),
    ).toBeVisible();
  } finally {
    await other.close();
  }
});

test("Today follows moves and skips and leaves an unscheduled draft inside Training", async ({
  page,
}) => {
  const today = await planRoutine(page);
  const tomorrow = addScheduleDays(today, 1);
  const nextWeek = addScheduleDays(today, 7);
  const schedule = page.getByRole("region", {
    name: "Scheduled workouts",
    exact: true,
  });
  await schedule
    .getByRole("button", { name: `Change Today's strength on ${today}`, exact: true })
    .click();
  await page.getByLabel("Scheduled date", { exact: true }).fill(tomorrow);
  await page.getByRole("button", { name: "Move workout", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/home");
  const section = page.getByRole("region", { name: "Today's workouts", exact: true });
  await expect(section.getByRole("listitem")).toHaveCount(0);
  await expect(
    section.getByText("No workouts scheduled for today.", { exact: true }),
  ).toBeVisible();
  await page.goto("/training");
  await schedule
    .getByRole("button", {
      name: `Change Today's strength on ${nextWeek}`,
      exact: true,
    })
    .click();
  await page.getByLabel("Scheduled date", { exact: true }).fill(today);
  await page.getByRole("button", { name: "Move workout", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.goto("/home");
  await expect(section.getByRole("listitem")).toHaveCount(1);
  await expect(
    section.getByRole("button", { name: "Start workout", exact: true }),
  ).toBeVisible();
  await page.goto("/training");
  await schedule
    .getByRole("button", { name: `Change Today's strength on ${today}`, exact: true })
    .click();
  await page.getByRole("button", { name: "Skip workout", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Start Today's strength", exact: true })
    .click();
  await page.getByRole("button", { name: "Start workout", exact: true }).click();
  await expect(page).toHaveURL(/\/training\/workouts\//);
  await page.goto("/home");
  await expect(section.getByRole("listitem")).toHaveCount(1);
  await expect(section.getByText("Skipped", { exact: true })).toBeVisible();
  await expect(
    section.getByRole("button", { name: "Start workout", exact: true }),
  ).toHaveCount(0);
  await expect(
    section.getByRole("link", { name: "Resume workout", exact: true }),
  ).toHaveCount(0);
  await page.goto("/training");
  await expect(
    page
      .getByRole("region", { name: "Active workout", exact: true })
      .getByRole("link", { name: "Resume workout", exact: true }),
  ).toBeVisible();
});
