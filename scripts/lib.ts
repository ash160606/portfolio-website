import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export const repoRoot = join(import.meta.dir, "..");

const skipDirs = new Set([
  "node_modules",
  ".next",
  "storybook-static",
  "test-results",
  "playwright-report",
  ".git",
]);

/** Recursively lists files under `dir`, skipping build output and dependencies. */
export function walk(dir: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    if (skipDirs.has(name)) return [];
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

export function rel(path: string): string {
  return relative(repoRoot, path).replaceAll("\\", "/");
}

export function fail(title: string, problems: string[]): never {
  console.error(`✗ ${title}`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
