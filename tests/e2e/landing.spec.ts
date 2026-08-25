import { expect, test } from "@playwright/test";

test("the public sign-in page is usable on every supported viewport", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "A calmer way to act on today." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
});
