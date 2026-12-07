import { existsSync } from "node:fs";
import { join } from "node:path";

/** `path` if the file exists in apps/portfolio/public, else undefined, so a missing asset never 404s. Server only. */
export function publicAsset(path: string): string | undefined {
  return existsSync(join(process.cwd(), "public", path)) ? path : undefined;
}
