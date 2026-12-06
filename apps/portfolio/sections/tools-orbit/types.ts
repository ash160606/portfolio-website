/** What the camera is focused on. `null` is the overview with the moons orbiting. */
export type Focus = null | { kind: "earth" } | { kind: "moon"; slug: string };

export type OrbitGroup = { slug: string; title: string; tools: string[] };

/** Asset paths that exist on disk; undefined means "not added yet, use the fallback". */
export type OrbitAssets = {
  earth: string | undefined;
  moons: Record<string, string | undefined>;
  fallback: string | undefined;
  ringFont: string | undefined;
};

export function sameFocus(a: Focus, b: Focus): boolean {
  if (a === null || b === null) return a === b;
  if (a.kind === "earth" || b.kind === "earth") return a.kind === b.kind;
  return a.slug === b.slug;
}
