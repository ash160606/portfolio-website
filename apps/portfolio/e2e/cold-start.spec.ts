import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { waitForBoot } from "./boot";

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`cold start (${reducedMotion} motion)`, () => {
    test.use({ reducedMotion });

    test("covers the first paint, reaches 100%, then lifts and frees the page", async ({
      page,
    }) => {
      await page.goto("/");
      const screen = page.locator("[data-cold-start]");
      await expect(screen).toBeVisible();
      await expect(page.locator("#main > [inert]").first()).toBeAttached();

      const bar = page.getByRole("progressbar");
      await expect(bar).toHaveAttribute("aria-valuenow", "100", { timeout: 30_000 });
      await waitForBoot(page);

      await expect(page.locator("#main [inert]")).toHaveCount(0);
      await expect(page.locator("#main [aria-busy]")).toHaveCount(0);
    });

    test("has no axe violations while loading", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("[data-cold-start]")).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(results.violations).toEqual([]);
    });
  });
}
