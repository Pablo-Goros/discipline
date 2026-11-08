import { test, expect } from "./fixtures/authenticated";
import {
  createRoutine,
  startDraft,
  recordSet,
  delayNextMutation,
} from "./fixtures/training";

test("a second device cannot edit a locked routine and reconciles stale draft values", async ({
  page,
  browser,
  context,
  baseURL,
}) => {
  await createRoutine(page);
  const url = await startDraft(page);
  await recordSet(page, "5");
  const other = await browser.newContext({
    baseURL: baseURL!,
    storageState: await context.storageState(),
  });
  let releaseStaleSave: (() => void) | undefined;
  try {
    const second = await other.newPage();
    await second.goto("/training");
    await second.getByRole("button", { name: "Edit Strength", exact: true }).click();
    await second
      .getByLabel("Routine name", { exact: true })
      .fill("Changed from another device");
    await second.getByRole("button", { name: "Save routine", exact: true }).click();
    await expect(second.getByRole("alert")).toContainText("Resume or discard");
    await second.getByRole("button", { name: "Archive routine", exact: true }).click();
    await expect(second.getByRole("alert")).toContainText("Resume or discard");
    await second
      .getByRole("button", { name: "Close edit strength", exact: true })
      .click();
    await expect(
      second.getByRole("heading", { name: "Strength", exact: true }),
    ).toBeVisible();
    await second.goto(url);
    const staleSave = await delayNextMutation(second);
    releaseStaleSave = staleSave.release;
    await second.getByLabel("Set 1 repetitions", { exact: true }).fill("10");
    await staleSave.arrived;
    await recordSet(page, "6");
    staleSave.release();
    await expect(
      second.getByRole("status").filter({ hasText: /^Conflict$/ }),
    ).toBeVisible();
    await expect(second.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue(
      "10",
    );
    await expect(
      second.getByRole("region", { name: "Current saved workout", exact: true }),
    ).toContainText("6 repetitions");
    await second
      .getByRole("button", { name: "Save my reconciled values", exact: true })
      .click();
    await expect(
      second.getByRole("status").filter({ hasText: /^Saved$/ }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue(
      "10",
    );
  } finally {
    releaseStaleSave?.();
    await other.close();
  }
});

test("delayed real autosaves cannot alter a finished workout or recreate a deleted one", async ({
  page,
  browser,
  context,
  baseURL,
}) => {
  await createRoutine(page);
  const url = await startDraft(page);
  await recordSet(page, "5");
  const other = await browser.newContext({
    baseURL: baseURL!,
    storageState: await context.storageState(),
  });
  const releases: (() => void)[] = [];
  try {
    const second = await other.newPage();
    await second.goto(url);
    const pendingDraft = await delayNextMutation(page);
    releases.push(pendingDraft.release);
    await page.getByLabel("Set 1 repetitions", { exact: true }).fill("20");
    await pendingDraft.arrived;
    await second.getByRole("button", { name: "Finish workout", exact: true }).click();
    await expect(second.getByText("Completed workout", { exact: true })).toBeVisible();
    pendingDraft.release();
    await expect(
      page.getByRole("status").filter({ hasText: /^Unavailable$/ }),
    ).toBeVisible();
    await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue(
      "20",
    );
    await second.reload();
    await expect(
      second.getByText("5 repetitions · 0 kg", { exact: true }),
    ).toBeVisible();
    page.once("dialog", (dialog) => dialog.accept());
    await page.reload();
    await page.getByText("Correct completed workout", { exact: true }).click();
    await page.unroute("**/training/workouts/**");
    const pendingCorrection = await delayNextMutation(page);
    releases.push(pendingCorrection.release);
    await page.getByLabel("Set 1 repetitions", { exact: true }).fill("30");
    await pendingCorrection.arrived;
    await second
      .getByRole("button", { name: "Delete completed workout", exact: true })
      .click();
    await second.getByRole("button", { name: "Confirm deletion", exact: true }).click();
    await expect(second).toHaveURL(/\/training$/);
    pendingCorrection.release();
    await expect(
      page.getByRole("status").filter({ hasText: /^Unavailable$/ }),
    ).toBeVisible();
    await expect(page.getByLabel("Set 1 repetitions", { exact: true })).toHaveValue(
      "30",
    );
    await second.goto(url);
    await expect(
      second.getByRole("heading", { name: "404", exact: true }),
    ).toBeVisible();
    await second.goto("/training");
    await expect(
      second
        .getByRole("region", { name: "Completed workouts", exact: true })
        .getByRole("link"),
    ).toHaveCount(0);
  } finally {
    for (const release of releases) release();
    await other.close();
  }
});
