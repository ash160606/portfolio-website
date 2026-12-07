import type { Page } from "@playwright/test";

/** Waits for the cold-start screen to lift. Pages without one return at once. */
export async function waitForBoot(page: Page) {
  await page.locator("[data-cold-start]").waitFor({ state: "detached", timeout: 30_000 });
}
