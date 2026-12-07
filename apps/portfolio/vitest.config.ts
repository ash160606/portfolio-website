import { defineProject } from "vitest/config";

// Unit tests for pure section logic. e2e/ belongs to Playwright.
export default defineProject({
  test: {
    name: "portfolio",
    environment: "node",
    include: ["sections/**/*.test.ts", "lib/**/*.test.ts"],
  },
});
