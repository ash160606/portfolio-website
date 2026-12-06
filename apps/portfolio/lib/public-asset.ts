import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Returns `path` if the file exists in apps/portfolio/public, otherwise
 * undefined. Server-only: runs per request in dev and once at build for static
 * pages, so a placeholder asset that has not been added yet is simply skipped
 * instead of 404ing in the browser.
 */
export function publicAsset(path: string): string | undefined {
  return existsSync(join(process.cwd(), "public", path)) ? path : undefined;
}
