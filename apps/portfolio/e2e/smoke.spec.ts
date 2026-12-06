import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { waitForBoot } from "./boot";
import { routes } from "./routes";

for (const route of routes) {
  test.describe(`route ${route}`, () => {
    test("loads with a single h1", async ({ page }) => {
      const response = await page.goto(route);
      await waitForBoot(page);
      expect(response?.ok()).toBe(true);
      await expect(page.locator("h1")).toHaveCount(1);
    });

    test("has no axe violations (WCAG 2.2 AA)", async ({ page }) => {
      await page.goto(route);
      await waitForBoot(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });

    test("skip link is the first Tab stop and is visible on focus", async ({ page }) => {
      await page.goto(route);
      await waitForBoot(page);
      await page.keyboard.press("Tab");
      const skip = page.getByRole("link", { name: "Skip to content" });
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
    });
  });
}

test("unknown route renders the 404 page", async ({ page }) => {
  const response = await page.goto("/definitely-not-a-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("An error occurred :(");
  await expect(page.locator("[data-cold-start]")).toHaveCount(0);
});
