import { defineConfig } from "vitest/config";

// Unit and component tests: packages/* plus pure section logic in apps/portfolio.
export default defineConfig({
  test: {
    projects: ["packages/*", "apps/portfolio"],
  },
});
