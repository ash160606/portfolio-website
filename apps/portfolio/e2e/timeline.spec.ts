import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { waitForBoot } from "./boot";

async function openTimeline(page: Page) {
  await page.goto("/");
  await waitForBoot(page);
  await page.locator("#tools").scrollIntoViewIfNeeded();
  await page.getByRole("heading", { name: "My Tools" }).click();
  const earth = page.getByRole("button", { name: "Earth: my journey", exact: true });
  for (let i = 0; i < 10 && !(await earth.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press("Tab");
  }
  await page.keyboard.press("Enter");
  const climb = page.getByRole("button", { name: "Climb my journey" });
  await climb.click();
  return { climb, dialog: page.getByRole("dialog", { name: "My Journey" }) };
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test.describe(`timeline (${reducedMotion} motion)`, () => {
    test.use({ reducedMotion });

    test("opens as a titled dialog listing every entry", async ({ page }) => {
      const { dialog } = await openTimeline(page);
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("listitem")).toHaveCount(10);
    });

    test("scrolling climbs to the newest entry", async ({ page }) => {
      const { dialog } = await openTimeline(page);
      await dialog.locator(".overflow-y-auto").evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await expect(dialog.getByRole("article", { name: "Software Developer" })).toBeInViewport();
    });

    test("Escape closes and returns focus to the Climb button", async ({ page }) => {
      const { climb, dialog } = await openTimeline(page);
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(climb).toBeFocused();
    });

    test("has no axe violations while open", async ({ page }) => {
      await openTimeline(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  });
}
