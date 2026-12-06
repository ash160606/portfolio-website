import { describe, expect, it } from "vitest";
import { arcLengthAt, branchPath, buildBranch, mulberry32, valueNoise } from "./branch";

const options = {
  count: 10,
  seed: 7,
  amplitude: 30,
  height: 4000,
  trunk: 300,
  noise: 0.2,
  wobble: 5,
};

describe("mulberry32 and valueNoise", () => {
  it("are deterministic per seed and stay in range", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 50; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
    const n = valueNoise(3);
    for (let t = 0; t < 20; t += 0.37) expect(Math.abs(n(t))).toBeLessThanOrEqual(1);
  });
});

describe("buildBranch", () => {
  const branch = buildBranch(options);

  it("is identical for the same seed and differs for another", () => {
    expect(buildBranch(options)).toEqual(branch);
    expect(buildBranch({ ...options, seed: 8 }).points).not.toEqual(branch.points);
  });

  it("has exactly one node per entry, bottom to top", () => {
    expect(branch.nodes).toHaveLength(10);
    const ys = branch.nodes.map((n) => n.y);
    expect(ys).toEqual([...ys].sort((a, b) => a - b));
  });

  it("alternates node sides, and each node bends toward its side", () => {
    branch.nodes.forEach((node, i) => {
      expect(node.side).toBe(i % 2 === 0 ? "right" : "left");
      expect(Math.sign(node.x)).toBe(node.side === "right" ? 1 : -1);
    });
  });

  it("keeps |x| within amplitude × (1 + noise) + wobble", () => {
    const bound = options.amplitude * (1 + options.noise) + options.wobble;
    for (const p of branch.points) expect(Math.abs(p.x)).toBeLessThanOrEqual(bound + 1e-9);
  });

  it("is straight along the trunk and starts at the base", () => {
    expect(branch.points[0]).toEqual({ x: 0, y: 0, s: 0 });
    for (const p of branch.points.filter((p) => p.y <= options.trunk)) expect(p.x).toBe(0);
  });

  it("has monotonic arc length that ends at `length`, longer than the height", () => {
    for (let i = 1; i < branch.points.length; i++) {
      expect(branch.points[i]?.s).toBeGreaterThan(branch.points[i - 1]?.s ?? 0);
    }
    expect(branch.points.at(-1)?.s).toBe(branch.length);
    expect(branch.length).toBeGreaterThan(options.height);
  });

  it("reaches the full height", () => {
    expect(branch.points.at(-1)?.y).toBe(options.height);
  });

  it("handles zero and one entries", () => {
    const none = buildBranch({ ...options, count: 0 });
    expect(none.nodes).toEqual([]);
    expect(none.points.every((p) => p.x === 0)).toBe(true);
    const one = buildBranch({ ...options, count: 1 });
    expect(one.nodes).toHaveLength(1);
    expect(one.nodes[0]?.side).toBe("right");
  });
});

describe("arcLengthAt", () => {
  const branch = buildBranch(options);

  it("is 0 at the base and the full length at the top", () => {
    expect(arcLengthAt(branch, 0)).toBe(0);
    expect(arcLengthAt(branch, -5)).toBe(0);
    expect(arcLengthAt(branch, options.height)).toBe(branch.length);
  });

  it("matches the samples and grows with height", () => {
    const sample = branch.points[200];
    if (!sample) throw new Error("missing sample");
    expect(arcLengthAt(branch, sample.y)).toBeCloseTo(sample.s);
    expect(arcLengthAt(branch, 1001)).toBeGreaterThan(arcLengthAt(branch, 1000));
  });
});

describe("branchPath", () => {
  it("starts at the base, bottom-centre of its box, and ends at the top", () => {
    const branch = buildBranch(options);
    const d = branchPath(branch.points, 100, options.height);
    expect(d.startsWith(`M100.0 ${options.height}.0`)).toBe(true);
    expect(d.endsWith(" 0.0")).toBe(true);
    expect(d.match(/L/g)?.length).toBeGreaterThan(100);
  });
});
