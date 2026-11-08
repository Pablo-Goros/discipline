import { test, expect } from "./fixtures/authenticated";
import { createRoutine, startDraft, recordSet } from "./fixtures/training";

test("foreign exercise, routine, occurrence and workout identifiers cannot change another account", async ({
  page,
  otherAccount,
}) => {
  const owner = await createRoutine(page, "Private owner");
  await page
    .getByRole("button", { name: "Schedule Private owner", exact: true })
    .click();
  await page.getByLabel("Monday", { exact: true }).check();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  await page
    .getByRole("region", { name: "Scheduled workouts", exact: true })
    .getByRole("button", { name: /^Change / })
    .first()
    .click();
  const occurrenceId = await page
    .getByRole("dialog")
    .locator('input[name="occurrenceId"]')
    .inputValue();
  await page
    .getByRole("button", { name: "Close change scheduled workout", exact: true })
    .click();
  const foreignUrl = await startDraft(page, "Private owner");
  const foreignWorkoutId = foreignUrl.split("/").at(-1)!;
  await recordSet(page, "7");

  const second = otherAccount.page;
  await createRoutine(second, "Other routine");
  await expect(second.getByText("Private owner", { exact: true })).toHaveCount(0);
  await second.getByRole("button", { name: "Rename Squat", exact: true }).click();
  await second
    .getByRole("dialog")
    .locator('input[name="id"]')
    .evaluate((input, id) => {
      (input as HTMLInputElement).value = id;
    }, owner.exerciseId);
  await second.getByLabel("Exercise name", { exact: true }).fill("Foreign rename");
  await second.getByRole("button", { name: "Save exercise", exact: true }).click();
  await expect(second.getByRole("alert")).toContainText("Exercise not found");
  await second.getByRole("button", { name: "Close rename squat", exact: true }).click();

  await second.getByRole("button", { name: "New routine", exact: true }).click();
  await second.getByLabel("Routine name", { exact: true }).fill("Forged reference");
  await second.getByRole("button", { name: "Add exercise", exact: true }).click();
  await second
    .getByRole("dialog")
    .locator('input[name="exerciseIds"]')
    .evaluate((input, id) => {
      (input as HTMLInputElement).value = id;
    }, owner.exerciseId);
  await second.getByRole("button", { name: "Create routine", exact: true }).click();
  await expect(second.getByRole("alert")).toContainText("Exercise not found");
  await second.getByRole("button", { name: "Close new routine", exact: true }).click();

  await second
    .getByRole("button", { name: "Start Other routine", exact: true })
    .click();
  await second
    .getByRole("dialog")
    .locator('input[name="routineId"]')
    .evaluate((input, id) => {
      (input as HTMLInputElement).value = id;
    }, owner.routineId);
  await second.getByRole("button", { name: "Start workout", exact: true }).click();
  await expect(second.getByRole("alert")).toContainText("Routine not found");
  await second
    .getByRole("button", { name: "Close start other routine", exact: true })
    .click();

  await second
    .getByRole("button", { name: "Start Other routine", exact: true })
    .click();
  await second
    .getByLabel("Scheduled workout (optional)", { exact: true })
    .evaluate((select, id) => {
      (select as HTMLSelectElement).add(new Option("Foreign occurrence", id));
    }, occurrenceId);
  await second
    .getByLabel("Scheduled workout (optional)", { exact: true })
    .selectOption(occurrenceId);
  await second.getByRole("button", { name: "Start workout", exact: true }).click();
  await expect(second.getByRole("alert")).toContainText(
    "does not belong to this routine",
  );
  await second
    .getByRole("button", { name: "Close start other routine", exact: true })
    .click();

  await second.goto(foreignUrl);
  await expect(second.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  await expect(second.getByText("Private owner", { exact: true })).toHaveCount(0);
  await second.goto("/training");
  const ownUrl = await startDraft(second, "Other routine");
  const ownWorkoutId = ownUrl.split("/").at(-1)!;
  await recordSet(second, "5");
  let forged = false;
  await second.route("**/training/workouts/**", async (route) => {
    if (!forged && route.request().method() === "POST") {
      forged = true;
      await route.continue({
        postData: route
          .request()
          .postData()!
          .replaceAll(ownWorkoutId, foreignWorkoutId),
      });
    } else await route.continue();
  });
  await second.getByLabel("Set 1 repetitions", { exact: true }).fill("99");
  await expect(
    second.getByRole("status").filter({ hasText: /^Unavailable$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue("7");
  second.once("dialog", (dialog) => dialog.accept());
  await second.reload();
  await second.getByRole("button", { name: "Finish workout", exact: true }).click();
  await expect(second.getByText("Completed workout", { exact: true })).toBeVisible();
  await second
    .getByRole("button", { name: "Delete completed workout", exact: true })
    .click();
  await second
    .getByRole("dialog")
    .locator('input[name="id"]')
    .evaluate((input, id) => {
      (input as HTMLInputElement).value = id;
    }, foreignWorkoutId);
  await second.getByRole("button", { name: "Confirm deletion", exact: true }).click();
  await page.reload();
  await expect(page.getByText("Workout draft", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue("7");
});

test("deleting an account through Settings revokes its training access and retains the other account", async ({
  page,
  accountId,
  otherAccount,
  browser,
  context,
  baseURL,
}) => {
  await createRoutine(otherAccount.page, "Surviving account routine");
  await createRoutine(page, "Account to delete");
  await page
    .getByRole("button", { name: "Schedule Account to delete", exact: true })
    .click();
  await page.getByLabel("Monday", { exact: true }).check();
  await page.getByRole("button", { name: "Save schedule", exact: true }).click();
  await page
    .getByRole("button", { name: "Start Account to delete", exact: true })
    .click();
  const occurrenceId = await page
    .getByLabel("Scheduled workout (optional)", { exact: true })
    .locator("option")
    .nth(1)
    .getAttribute("value");
  await page
    .getByLabel("Scheduled workout (optional)", { exact: true })
    .selectOption(occurrenceId!);
  await page.getByRole("button", { name: "Start workout", exact: true }).click();
  const url = page.url();
  await recordSet(page, "8");
  await page.getByRole("button", { name: "Finish workout", exact: true }).click();
  await expect(page.getByText("Completed workout", { exact: true })).toBeVisible();
  const oldSession = await context.storageState();
  await page.goto("/settings");
  await page.getByRole("button", { name: "Delete account", exact: true }).click();
  await page.locator("#delete-email").fill(`${accountId}@example.test`);
  await page
    .getByLabel("Type DELETE MY ACCOUNT to confirm", { exact: true })
    .fill("DELETE MY ACCOUNT");
  await page.getByRole("button", { name: "Delete permanently", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Continue with Google", exact: true }),
  ).toBeVisible();
  const formerDevice = await browser.newContext({
    baseURL: baseURL!,
    storageState: oldSession,
  });
  try {
    const stale = await formerDevice.newPage();
    await stale.goto(url);
    await expect(
      stale.getByRole("button", { name: "Continue with Google", exact: true }),
    ).toBeVisible();
    await stale.goto("/training");
    await expect(
      stale.getByRole("button", { name: "Continue with Google", exact: true }),
    ).toBeVisible();
    await otherAccount.page.reload();
    await expect(
      otherAccount.page.getByRole("heading", {
        name: "Surviving account routine",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      otherAccount.page.getByText("Account to delete", { exact: true }),
    ).toHaveCount(0);
  } finally {
    await formerDevice.close();
  }
});
