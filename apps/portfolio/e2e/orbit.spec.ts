import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { waitForBoot } from "./boot";

const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function tabTo(page: Page, name: string) {
  const target = page.getByRole("button", { name, exact: true });
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return target;
  }
  throw new Error(`could not Tab to "${name}"`);
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`tools orbit (${reducedMotion} motion)`, () => {
    test.use({ reducedMotion });

    test.beforeEach(async ({ page }) => {
      await page.goto("/");
      await waitForBoot(page);
      await page.locator("#tools").scrollIntoViewIfNeeded();
    });

    test("keyboard reaches a hidden group button, which becomes visible", async ({ page }) => {
      await page.getByRole("heading", { name: "My Ecosystem" }).click();
      const button = await tabTo(page, "FullStack Development");
      await expect(button).toBeVisible();
    });

    test("selecting a group shows Back, announces the tools, and Escape resets", async ({
      page,
    }) => {
      await page.getByRole("heading", { name: "My Ecosystem" }).click();
      const button = await tabTo(page, "Tools & Platforms");
      await page.keyboard.press("Enter");

      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("button", { name: "Back to orbit" })).toBeVisible();
      await expect(page.locator("[aria-live=polite]")).toContainText("Tools & Platforms: Git");

      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: "Back to orbit" })).toHaveCount(0);
      await expect(button).toHaveAttribute("aria-pressed", "false");
    });

    test("Back returns to the overview from the Earth shot", async ({ page }) => {
      await page.getByRole("heading", { name: "My Ecosystem" }).click();
      await tabTo(page, "Earth: my journey");
      await page.keyboard.press("Enter");
      await page.getByRole("button", { name: "Back to orbit" }).click();
      await expect(page.getByRole("button", { name: "Back to orbit" })).toHaveCount(0);
    });

    test("has no axe violations, overview and focused", async ({ page }) => {
      const overview = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(overview.violations).toEqual([]);

      await page.getByRole("heading", { name: "My Ecosystem" }).click();
      await tabTo(page, "FullStack Development");
      await page.keyboard.press("Enter");
      const focused = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(focused.violations).toEqual([]);
    });
  });
}
