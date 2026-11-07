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

test("a workout draft resumes with a fixed routine and can be discarded", async ({
  page,
}) => {
  await page.goto("/training");
  await page.getByRole("button", { name: "New exercise", exact: true }).click();
  await page.getByLabel("Exercise name", { exact: true }).fill("Squat");
  await page.getByRole("button", { name: "Create exercise", exact: true }).click();
  await page.getByRole("button", { name: "New routine", exact: true }).click();
  await page.getByLabel("Routine name", { exact: true }).fill("Strength");
  await page
    .getByLabel("Choose exercise")
    .selectOption({ label: "Squat · repetitions" });
  await page.getByRole("button", { name: "Add exercise", exact: true }).click();
  await page.getByRole("button", { name: "Create routine", exact: true }).click();
  await page.getByRole("button", { name: "Start Strength", exact: true }).click();
  await page.getByLabel("Training date", { exact: true }).fill("2026-01-01");
  await page.getByRole("button", { name: "Start workout", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Strength", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Training date: 2026-01-01", { exact: true }),
  ).toBeVisible();
  let failNextSave = true;
  await page.route("**/training/workouts/**", async (route) => {
    if (failNextSave && route.request().method() === "POST") {
      failNextSave = false;
      await route.abort("failed");
    } else await route.continue();
  });
  await page.getByRole("button", { name: "Add set to Squat", exact: true }).click();
  await page.getByLabel("Set 1 repetitions", { exact: true }).fill("8");
  await page.getByLabel("Set 1 weight (kg)", { exact: true }).fill("40.25");
  await expect(
    page.getByRole("button", { name: "Retry save", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue("8");
  await page.getByRole("button", { name: "Retry save", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
  const url = page.url();
  await page.goto("/training");
  await page.getByRole("link", { name: "Resume workout", exact: true }).click();
  await expect(page).toHaveURL(url);
  await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue("8");
  await expect(page.getByLabel("Set 1 weight (kg)", { exact: true })).toHaveValue(
    "40.25",
  );
  await page.getByRole("button", { name: "Discard workout", exact: true }).click();
  await page.getByRole("button", { name: "Confirm discard", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Training", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Resume workout", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Start Strength", exact: true }).click();
  await page.getByRole("button", { name: "Start workout", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Finish workout", exact: true }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Add set to Squat", exact: true }).click();
  await page.getByLabel("Set 1 repetitions", { exact: true }).fill("10");
  await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
  await page.getByRole("button", { name: "Finish workout", exact: true }).click();
  await expect(page.getByText("Completed workout", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("10 repetitions · 0 kg", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Back to Training", exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Completed workouts", exact: true })
      .getByRole("link"),
  ).toHaveCount(1);
  await page
    .getByRole("region", { name: "Completed workouts", exact: true })
    .getByRole("link")
    .click();
  await page.getByText("Correct completed workout", { exact: true }).click();
  await page.getByLabel("Training date", { exact: true }).fill("2026-01-04");
  await page.getByLabel("Set 1 repetitions", { exact: true }).fill("12");
  await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Training date: 2026-01-04", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("12 repetitions · 0 kg", { exact: true })).toBeVisible();
  await page.getByText("Correct completed workout", { exact: true }).click();
  await page.getByLabel("Training date", { exact: true }).fill("2026-01-05");
  await expect(page.getByRole("status").filter({ hasText: /^Saved$/ })).toBeVisible();
  await page.getByRole("button", { name: "Remove Squat set 1", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: /^Validation needed$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText("Training date: 2026-01-05", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("12 repetitions · 0 kg", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Delete completed workout", exact: true })
    .click();
  await page.getByRole("button", { name: "Confirm deletion", exact: true }).click();
  await expect(
    page
      .getByRole("region", { name: "Completed workouts", exact: true })
      .getByRole("link"),
  ).toHaveCount(0);
});
