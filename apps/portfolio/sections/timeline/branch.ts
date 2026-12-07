/**
 * The timeline branch shape: mostly straight up, with a shallow sine sway (one
 * bend per leaf) and a little seeded noise on top. Pure and deterministic (same seed → same branch), with no
 * DOM access, so Vitest can test it.
 *
 * Coordinates: x is the horizontal offset from the branch's centre line; y is
 * the height above the base (0 = where it leaves the horizon), growing upward.
 */

export type BranchPoint = { x: number; y: number /** Arc length from the base. */; s: number };
export type BranchNode = BranchPoint & { index: number; side: "left" | "right" };
export type Branch = { points: BranchPoint[]; nodes: BranchNode[]; length: number };

export type BranchOptions = {
  /** Number of leaves; the branch gets exactly this many bends (half-waves). */
  count: number;
  seed: number;
  /** Peak horizontal offset before noise, px. */
  amplitude: number;
  /** Total height, px. */
  height: number;
  /** Straight trunk before the first bend, px. */
  trunk?: number;
  /** How much the amplitude wanders, as a fraction of `amplitude` (0–1). */
  noise?: number;
  /**
   * Free side-to-side noise, px, independent of the sway. Keep it below
   * `amplitude × (1 − noise)` so each leaf's bend still leans toward its side.
   */
  wobble?: number;
  /** Sample spacing along y, px. */
  step?: number;
};

/** mulberry32: a tiny seeded PRNG returning [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth 1-D value noise in [-1, 1], one random value per integer lattice point. */
export function valueNoise(seed: number): (t: number) => number {
  const random = mulberry32(seed);
  const lattice: number[] = [];
  const at = (i: number) => {
    while (lattice.length <= i) lattice.push(random() * 2 - 1);
    return lattice[i] ?? 0;
  };
  return (t: number) => {
    const clamped = Math.max(0, t);
    const i = Math.floor(clamped);
    const f = clamped - i;
    const smooth = f * f * f * (f * (f * 6 - 15) + 10); // quintic: no kinks in the curvature
    return at(i) + (at(i + 1) - at(i)) * smooth;
  };
}

export function buildBranch({
  count,
  seed,
  amplitude,
  height,
  trunk = 0,
  noise = 0.35,
  wobble = 0,
  step = 4,
}: BranchOptions): Branch {
  const ampNoise = valueNoise(seed);
  const drift = valueNoise(seed + 1);
  const bends = Math.max(count, 1);
  const half = (height - trunk) / bends; // height of one bend

  const xAt = (y: number) => {
    if (count === 0 || y <= trunk) return 0;
    const t = (y - trunk) / half; // in bends
    const amp = amplitude * (1 + noise * ampNoise(t * 0.4));
    // Ease the bend in over its first half so the trunk curves away from the horizon
    // instead of kinking. Peaks (t = i + ½) are untouched.
    const e = Math.min(1, t * 2);
    const ease = e * e * (3 - 2 * e);
    return (amp * Math.sin(Math.PI * t) + wobble * drift(t * 0.8)) * ease;
  };

  const points: BranchPoint[] = [];
  let s = 0;
  let prev: { x: number; y: number } | null = null;
  const samples = Math.max(1, Math.ceil(height / step));
  for (let k = 0; k <= samples; k++) {
    const y = Math.min(height, k * step);
    const x = xAt(y);
    if (prev) s += Math.hypot(x - prev.x, y - prev.y);
    points.push({ x, y, s });
    prev = { x, y };
  }

  // Leaves sit on the bend peaks: sin = ±1 at t = i + ½, alternating sides.
  const nodes: BranchNode[] = [];
  for (let index = 0; index < count; index++) {
    const y = trunk + (index + 0.5) * half;
    const sample = Math.min(points.length - 1, Math.round(y / step));
    const point = points[sample] ?? { x: 0, y, s: 0 };
    nodes.push({
      index,
      x: point.x,
      y: point.y,
      s: point.s,
      side: index % 2 === 0 ? "right" : "left",
    });
  }

  return { points, nodes, length: s };
}

/** Arc length from the base to height `y`, interpolated between samples. */
export function arcLengthAt({ points, length }: Branch, y: number): number {
  if (points.length === 0 || y <= 0) return 0;
  const last = points.at(-1);
  if (!last || y >= last.y) return length;
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if ((points[mid]?.y ?? 0) <= y) lo = mid;
    else hi = mid;
  }
  const a = points[lo];
  const b = points[hi];
  if (!a || !b) return 0;
  const t = (y - a.y) / (b.y - a.y || 1);
  return a.s + (b.s - a.s) * t;
}

/** Samples per path vertex: the curve is smooth, so every few samples is plenty. */
const PATH_STRIDE = 3;

/**
 * An SVG path for the branch, in a box `height` tall with the base at the
 * bottom: x is `centerX + point.x`, y is `height − point.y`.
 */
export function branchPath(points: BranchPoint[], centerX: number, height: number): string {
  const kept = points.filter((_, i) => i % PATH_STRIDE === 0 || i === points.length - 1);
  return kept
    .map(
      (p, i) => `${i === 0 ? "M" : "L"}${(centerX + p.x).toFixed(1)} ${(height - p.y).toFixed(1)}`,
    )
    .join("");
}
