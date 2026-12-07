import { describe, expect, it } from "vitest";
import {
  domeProfile,
  earthDomePose,
  fitDistance,
  length,
  limitingFov,
  moonFocusPose,
  orbitAngle,
  orbitPosition,
  overviewPose,
  type Pose,
  ringLayout,
  type Sphere,
  type Vec3,
} from "./camera";
import { EARTH_RADIUS, FOV } from "./constants";

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const deg = (rad: number) => (rad * 180) / Math.PI;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** True if the sphere sits inside the view frustum of a camera at `pose` (no roll). */
function inFrame(pose: Pose, { center, radius }: Sphere, fovDeg: number, aspect: number) {
  const f = sub(pose.target, pose.position);
  const fl = length(f);
  const forward: Vec3 = [f[0] / fl, f[1] / fl, f[2] / fl];
  const rl = Math.hypot(forward[2], forward[0]);
  const right: Vec3 = [-forward[2] / rl, 0, forward[0] / rl];
  const up: Vec3 = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ];
  const rel = sub(center, pose.position);
  const depth = dot(rel, forward);
  const tanV = Math.tan((fovDeg * Math.PI) / 360);
  const eps = 1e-6;
  return (
    Math.abs(dot(rel, right)) + radius <= depth * tanV * aspect + eps &&
    Math.abs(dot(rel, up)) + radius <= depth * tanV + eps
  );
}

describe("orbitPosition", () => {
  const orbit = { radius: 4, speed: 0.5, phase: 0, tilt: 0.3 };

  it("stays on the orbit radius at any time", () => {
    for (const t of [0, 1.3, 7, 100]) expect(length(orbitPosition(t, orbit))).toBeCloseTo(4);
  });

  it("starts on the +x axis at phase 0", () => {
    const [x, y, z] = orbitPosition(0, orbit);
    expect([x, y, z].map((v) => Number(v.toFixed(6)))).toEqual([4, 0, 0]);
  });

  it("hurries across the far side and still completes a turn in 2π / speed", () => {
    const swept = { radius: 4, speed: 1, phase: 0, tilt: 0, sweep: 0.5 };
    const behind = (t: number) => orbitPosition(t, swept)[2] < 0;
    let back = 0;
    const steps = 2000;
    for (let i = 0; i < steps; i++) if (behind((i / steps) * 2 * Math.PI)) back++;
    expect(back / steps).toBeLessThan(0.4);
    expect(orbitAngle(2 * Math.PI, swept) - orbitAngle(0, swept)).toBeCloseTo(2 * Math.PI);
  });

  it("stays in the y = 0 plane when untilted", () => {
    expect(orbitPosition(2, { ...orbit, tilt: 0 })[1]).toBeCloseTo(0);
  });
});

describe("fitDistance", () => {
  it("uses the horizontal FOV when the view is portrait", () => {
    expect(limitingFov(40, 0.5)).toBeLessThan((40 * Math.PI) / 180);
    expect(limitingFov(40, 2)).toBeCloseTo((40 * Math.PI) / 180);
  });

  it("makes the sphere's angular radius equal half the limiting FOV", () => {
    const d = fitDistance(2, 40, 1.6);
    expect(Math.asin(2 / d)).toBeCloseTo(limitingFov(40, 1.6) / 2);
  });
});

describe("overviewPose", () => {
  const system: Sphere[] = [
    { center: [0, 0, 0], radius: 1.6 },
    { center: [5, 0, 0], radius: 0.5 },
    { center: [-5, 0, 0], radius: 0.5 },
    { center: [0, 1.5, -4], radius: 0.5 },
  ];

  it("looks straight down the middle, from the requested elevation", () => {
    const pose = overviewPose(system, 40, 16 / 9, 18);
    expect(pose.target[0]).toBe(0);
    expect(pose.position[0]).toBe(0);
    const view = sub(pose.position, pose.target);
    expect(deg(Math.atan2(view[1], view[2]))).toBeCloseTo(18);
  });

  it("centres a lopsided system in the frame instead of aiming at the origin", () => {
    // Everything sits above Earth: aiming at the origin would leave the bottom half empty.
    const lopsided: Sphere[] = [
      { center: [0, 0, 0], radius: 1 },
      { center: [3, 3, 0], radius: 0.5 },
      { center: [-3, 3, 0], radius: 0.5 },
    ];
    const pose = overviewPose(lopsided, 40, 16 / 9);
    expect(pose.target[1]).toBeGreaterThan(0);
    const e = (18 * Math.PI) / 180;
    for (const s of lopsided) expect(inFrame(pose, s, 40, 16 / 9)).toBe(true);
    // About as much room above the system as below it.
    const tan = Math.tan((20 * Math.PI) / 180) * 0.98;
    const fwd = sub(pose.target, pose.position);
    const f = length(fwd);
    const forward: Vec3 = [fwd[0] / f, fwd[1] / f, fwd[2] / f];
    const up: Vec3 = [0, Math.cos(e), -Math.sin(e)];
    const extent = (sign: number) =>
      Math.max(
        ...lopsided.map(({ center, radius }) => {
          const rel = sub(center, pose.position);
          return (sign * dot(rel, up) + radius) / (dot(rel, forward) * tan);
        }),
      );
    expect(Math.abs(extent(1) - extent(-1))).toBeLessThan(0.1);
  });

  it("keeps every sphere inside the frame, on wide and portrait views", () => {
    for (const aspect of [16 / 9, 0.8, 0.46]) {
      const pose = overviewPose(system, 40, aspect, 18, 1);
      for (const s of system) expect(inFrame(pose, s, 40, aspect)).toBe(true);
    }
  });

  it("keeps every sphere inside the frame with the default margin, at any aspect", () => {
    for (const aspect of [16 / 9, 2.4, 1, 2 / 3, 0.46]) {
      const pose = overviewPose(system, 40, aspect);
      for (const s of system) expect(inFrame(pose, s, 40, aspect)).toBe(true);
    }
  });

  it("backs off further on a portrait view", () => {
    expect(length(overviewPose(system, 40, 0.8).position)).toBeGreaterThan(
      length(overviewPose(system, 40, 16 / 9).position),
    );
  });
});

describe("moonFocusPose", () => {
  const moon: Vec3 = [3, 0.5, -1];
  const pose = moonFocusPose(moon, [0, 3, 12], 0.8, 40, 16 / 9, 12);

  it("targets the moon from the fit distance", () => {
    expect(pose.target).toEqual(moon);
    expect(length(sub(pose.position, moon))).toBeCloseTo(fitDistance(0.8, 40, 16 / 9));
  });

  it("sits at the requested elevation above the moon", () => {
    const offset = sub(pose.position, moon);
    expect(deg(Math.asin(offset[1] / length(offset)))).toBeCloseTo(12);
  });

  it("looks along the orbit tangent, so Earth is off to the side", () => {
    const offset = sub(pose.position, moon);
    // Horizontal offset is perpendicular to the moon's radial direction.
    expect(offset[0] * moon[0] + offset[2] * moon[2]).toBeCloseTo(0);
  });

  it("stays on the camera's current side of the tangent", () => {
    const offset = sub(pose.position, moon);
    const from: Vec3 = [0, 3, 12];
    expect(offset[0] * (from[0] - moon[0]) + offset[2] * (from[2] - moon[2])).toBeGreaterThan(0);
    const flipped = sub(moonFocusPose(moon, [6, 3, 8], 0.8, 40, 16 / 9).position, moon);
    expect(flipped[0] * (6 - moon[0]) + flipped[2] * (8 - moon[2])).toBeGreaterThan(0);
  });

  it("keeps Earth out of a 40° frame", () => {
    const toEarth = sub([0, 0, 0], pose.position);
    const toMoon = sub(moon, pose.position);
    const cos =
      (toEarth[0] * toMoon[0] + toEarth[1] * toMoon[1] + toEarth[2] * toMoon[2]) /
      (length(toEarth) * length(toMoon));
    expect(deg(Math.acos(cos))).toBeGreaterThan(20 + deg(Math.asin(1.6 / length(toEarth))));
  });
});

describe("earthDomePose", () => {
  // The scene's own numbers: the timeline lines its branch up with this dome.
  const R = EARTH_RADIUS;
  const fov = FOV;
  const { position, target } = earthDomePose(R, fov, 16 / 9);

  it("puts the camera level with the equator", () => {
    expect(position[1]).toBe(0);
  });

  it("tilts the view up by half the FOV, so the equator is the bottom edge", () => {
    const view = sub(target, position);
    expect(deg(Math.atan2(view[1], Math.hypot(view[0], view[2])))).toBeCloseTo(fov / 2);
  });

  it("puts the top of the dome in the middle of a wide screen", () => {
    expect(deg(Math.asin(R / length(position)))).toBeCloseTo(fov / 2);
    expect(domeProfile(R, fov, 16 / 9).top).toBeCloseTo(0.5);
  });

  it("backs off on a narrow screen so the dome fits the width", () => {
    const narrow = earthDomePose(R, fov, 0.46);
    expect(length(narrow.position)).toBeGreaterThan(length(position));
    const profile = domeProfile(R, fov, 0.46);
    expect(profile.halfWidth).toBeLessThanOrEqual(0.9 + 1e-9);
    expect(profile.top).toBeGreaterThan(0.5);
  });

  it("keeps the camera outside the sphere", () => {
    expect(length(position)).toBeGreaterThan(R);
  });
});

describe("ringLayout", () => {
  it("returns angles inside one turn, in order", () => {
    const { labels } = ringLayout(["TypeScript", "React", "Java"], 0.7);
    const angles = labels.map((l) => l.angle);
    expect(angles).toEqual([...angles].sort((a, b) => a - b));
    expect(angles.every((a) => a > 0 && a < 2 * Math.PI)).toBe(true);
  });

  it("gives longer labels more of the ring", () => {
    const { labels } = ringLayout(["A", "A very long label", "B"], 1);
    const [a, b, c] = labels.map((l) => l.angle);
    expect((b ?? 0) - (a ?? 0)).toBeGreaterThan(1);
    expect((c ?? 0) - (b ?? 0)).toBeGreaterThan(1);
  });

  it("shrinks the font so everything fits, and caps it for short lists", () => {
    const long = ringLayout(
      Array.from({ length: 20 }, () => "Classification Models"),
      0.7,
    );
    expect(long.fontSize).toBeLessThan(0.12);
    expect(ringLayout(["Git"], 0.7).fontSize).toBe(0.12);
  });

  it("handles an empty list", () => {
    expect(ringLayout([], 1).labels).toEqual([]);
  });
});
