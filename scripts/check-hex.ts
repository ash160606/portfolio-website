/**
 * Fails when a hex colour appears in source outside packages/tokens.
 * Raw colour values belong only in packages/tokens/src/tokens.css; everything
 * else uses semantic tokens (bg-primary, var(--color-accent)).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fail, rel, repoRoot, walk } from "./lib";

const scanned = /\.(ts|tsx|css|mdx)$/;
const allowed = /^packages\/tokens\//;
// #rgb, #rgba, #rrggbb, #rrggbbaa, not preceded by a word char or & (HTML entities).
const hex = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;

const problems: string[] = [];
for (const file of [...walk(join(repoRoot, "apps")), ...walk(join(repoRoot, "packages"))]) {
  const path = rel(file);
  if (!scanned.test(path) || allowed.test(path)) continue;
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const match of line.matchAll(hex)) problems.push(`${path}:${i + 1}  ${match[0]}`);
    });
}

if (problems.length > 0) {
  fail("Hex colours outside packages/tokens (use a semantic token instead):", problems);
}
console.log("✓ check-hex: no raw hex colours outside packages/tokens");
