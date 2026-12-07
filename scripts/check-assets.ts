/**
 * Planet textures must be WebP or KTX2 and 512 KB or smaller each.
 */
import { statSync } from "node:fs";
import { join } from "node:path";
import { fail, rel, repoRoot, walk } from "./lib";

const maxBytes = 512 * 1024;
const allowedExt = /\.(webp|ktx2)$/i;

const textures = walk(join(repoRoot, "apps")).filter(
  (f) => rel(f).includes("/public/textures/") && !f.endsWith(".gitkeep"),
);

const problems: string[] = [];
for (const file of textures) {
  const path = rel(file);
  if (!allowedExt.test(path)) problems.push(`${path}  not WebP or KTX2`);
  const { size } = statSync(file);
  if (size > maxBytes) problems.push(`${path}  ${(size / 1024).toFixed(0)} KB > 512 KB`);
}

if (problems.length > 0) fail("Texture budget exceeded:", problems);
console.log(`✓ check-assets: ${textures.length} texture file(s) within budget`);
