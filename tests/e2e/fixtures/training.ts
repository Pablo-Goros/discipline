import { expect, type Page } from "@playwright/test";

/** Exercise the real forms; database access remains confined to account fixtures. */
export async function createRoutine(page: Page, name = "Strength") {
  await page.goto("/training");
  await page.getByRole("button", { name: "New exercise", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Squat");
  await page.getByRole("button", { name: "Create exercise", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill(name);
  const exerciseId = await page
    .getByLabel("Choose exercise")
    .locator("option")
    .filter({ hasText: "Squat · repetitions" })
    .getAttribute("value");
  await page.getByLabel("Choose exercise").selectOption(exerciseId!);
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: `Start ${name}`, exact: true }).click();
  const routineId = await page
    .getByRole("dialog")
    .locator('input[name="routineId"]')
    .inputValue();
  await page
    .getByRole("button", { name: `Close start ${name.toLowerCase()}`, exact: true })
    .click();
  return { exerciseId: exerciseId!, routineId };
}

export async function startDraft(page: Page, name = "Strength") {
  await page.getByRole("button", { name: `Start ${name}`, exact: true }).click();
  await page.getByRole("button", { name: "Start workout", exact: true }).click();
  await expect(page).toHaveURL(/\/training\/workouts\//);
  return page.url();
}

export async function recordSet(page: Page, value: string) {
  if ((await page.getByLabel("Set 1 repetitions", { exact: true }).count()) === 0)
    await page.getByRole("button", { name: "Add set to Squat", exact: true }).click();
  await page.getByLabel("Set 1 repetitions", { exact: true }).fill(value);
  await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
}

/** Delay a real request, then forward it unchanged to the running application. */
export async function delayNextMutation(page: Page) {
  let release!: () => void;
  let intercepted!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const arrived = new Promise<void>((resolve) => {
    intercepted = resolve;
  });
  let held = false;
  await page.route("**/training/workouts/**", async (route) => {
    if (!held && route.request().method() === "POST") {
      held = true;
      intercepted();
      await gate;
    }
    await route.continue();
  });
  return { arrived, release };
}
