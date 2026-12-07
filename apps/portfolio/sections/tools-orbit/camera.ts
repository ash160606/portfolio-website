/**
 * Pure maths for the tools orbit: where the moons are, and where the camera
 * goes for each focus state. No three.js or DOM, so Vitest can test it.
 */

export type Vec3 = readonly [number, number, number];
export type Pose = { position: Vec3; target: Vec3 };

export type Orbit = {
  radius: number;
  /** Radians per second. */
  speed: number;
  /** Starting angle, radians. */
  phase: number;
  /** Inclination of the orbit plane about the x axis, radians. */
  tilt: number;
  /**
   * How much faster the moon crosses the far side (behind Earth, -z) than the
   * near side, 0–0.9. At 0.5 it is 1.5× faster behind and 0.5× in front.
   */
  sweep?: number;
};

/** The far side of an orbit (-z, away from the camera) in orbit-angle terms. */
const FAR_SIDE = -Math.PI / 2;

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function length([x, y, z]: Vec3): number {
  return Math.hypot(x, y, z);
}

/**
 * Orbit angle at time `t`: steady motion warped so the moon hurries across the
 * far side. dθ/du = 1 + sweep·cos(u − far), fastest at the far side and never
 * backwards while sweep < 1. One full turn still takes 2π / speed.
 */
export function orbitAngle(t: number, orbit: Orbit): number {
  const u = orbit.phase + t * orbit.speed;
  return u + (orbit.sweep ?? 0) * Math.sin(u - FAR_SIDE);
}

/** Position on an inclined circular orbit around the origin at time `t` seconds. */
export function orbitPosition(t: number, orbit: Orbit): Vec3 {
  const angle = orbitAngle(t, orbit);
  const x = Math.cos(angle) * orbit.radius;
  const flat = Math.sin(angle) * orbit.radius;
  return [x, flat * Math.sin(orbit.tilt), flat * Math.cos(orbit.tilt)];
}

/** The narrower of the vertical and horizontal fields of view, in radians. */
export function limitingFov(fovDeg: number, aspect: number): number {
  const vertical = toRad(fovDeg);
  const horizontal = 2 * Math.atan(Math.tan(vertical / 2) * aspect);
  return Math.min(vertical, horizontal);
}

/** Camera distance at which a sphere of `radius` exactly fits the view. */
export function fitDistance(radius: number, fovDeg: number, aspect: number): number {
  return radius / Math.sin(limitingFov(fovDeg, aspect) / 2);
}

export type Sphere = { center: Vec3; radius: number };

/**
 * Camera pose for the overview: looking down from `elevationDeg` above the
 * horizon, at the smallest distance that keeps every sphere inside the frame
 * (with `margin` < 1 leaving a border), both across and up/down.
 *
 * In camera space a sphere at p sits at depth d − p·u (u: unit vector toward
 * the camera) and needs |offset| + r ≤ depth · tan(fov/2) · margin on each axis.
 * The camera may also slide along its own up axis by s (the target slides
 * with it, so the view direction is unchanged): the vertical offset becomes
 * p·up − s. The s that needs the smallest distance centres the system in the
 * frame, so a lopsided system (moons passing low in front) still fills it.
 */
export function overviewPose(
  spheres: readonly Sphere[],
  fovDeg: number,
  aspect: number,
  elevationDeg = 18,
  margin = 0.98,
): Pose {
  const e = toRad(elevationDeg);
  const tanV = Math.tan(toRad(fovDeg) / 2) * margin;
  const tanH = Math.tan(toRad(fovDeg) / 2) * aspect * margin;
  const u: Vec3 = [0, Math.sin(e), Math.cos(e)];
  const up: Vec3 = [0, Math.cos(e), -Math.sin(e)];
  const distance = (shift: number) => {
    let d = 0;
    for (const { center: p, radius } of spheres) {
      const toward = p[1] * u[1] + p[2] * u[2];
      const across = Math.abs(p[0]) + radius;
      const vertical = Math.abs(p[1] * up[1] + p[2] * up[2] - shift) + radius;
      d = Math.max(d, toward + radius + across / tanH, toward + radius + vertical / tanV);
    }
    return d;
  };
  // distance(shift) is a max of V-shaped functions, so convex: a ternary search finds its minimum.
  let reach = 0;
  for (const { center: p, radius } of spheres) {
    reach = Math.max(reach, Math.abs(p[1] * up[1] + p[2] * up[2]) + radius);
  }
  let lo = -reach;
  let hi = reach;
  for (let i = 0; i < 60; i++) {
    const a = lo + (hi - lo) / 3;
    const b = hi - (hi - lo) / 3;
    if (distance(a) <= distance(b)) hi = b;
    else lo = a;
  }
  const d = distance((lo + hi) / 2);
  // Often a range of shifts all need d (the width binds, not the height): take its middle,
  // so the system sits centred up and down instead of hugging one edge.
  let low = -Infinity;
  let high = Infinity;
  for (const { center: p, radius } of spheres) {
    const toward = p[1] * u[1] + p[2] * u[2];
    const v = p[1] * up[1] + p[2] * up[2];
    const slack = Math.max(0, (d - toward - radius) * tanV - radius);
    low = Math.max(low, v - slack);
    high = Math.min(high, v + slack);
  }
  const shift = low <= high ? (low + high) / 2 : (lo + hi) / 2;
  const target: Vec3 = [0, shift * up[1], shift * up[2]];
  return {
    position: [0, target[1] + d * u[1], target[2] + d * u[2]],
    target,
  };
}

/**
 * Camera pose focused on a moon. The camera looks along the moon's orbit
 * tangent, so Earth sits far off to one side (out of frame) rather than
 * behind the moon, on whichever side of the tangent the camera already was
 * (`from`), so the move reads as a zoom rather than a swing. It sits
 * `elevationDeg` above the moon's equator so the tool ring reads as a
 * horizon. `fitRadius` is the radius that must stay in frame (ring + margin).
 */
export function moonFocusPose(
  moon: Vec3,
  from: Vec3,
  fitRadius: number,
  fovDeg: number,
  aspect: number,
  elevationDeg = 12,
): Pose {
  const d = fitDistance(fitRadius, fovDeg, aspect);
  const e = toRad(elevationDeg);
  const radial = Math.hypot(moon[0], moon[2]);
  // Horizontal tangent to the orbit at the moon: the radial direction turned 90°.
  let tx = radial < 1e-6 ? 1 : -moon[2] / radial;
  let tz = radial < 1e-6 ? 0 : moon[0] / radial;
  // Pick the tangent direction on the camera's current side.
  if ((from[0] - moon[0]) * tx + (from[2] - moon[2]) * tz < 0) {
    tx = -tx;
    tz = -tz;
  }
  const horizontal = d * Math.cos(e);
  return {
    position: [moon[0] + tx * horizontal, moon[1] + d * Math.sin(e), moon[2] + tz * horizontal],
    target: moon,
  };
}

/**
 * The Earth "dome" shot: the equator on the bottom edge of the screen and the
 * upper hemisphere rising to the middle, never wider than the frame.
 *
 * The camera sits level with the equator (y = 0), so the equatorial plane
 * passes through the camera and projects to a straight horizontal line. The
 * view is tilted up by half the vertical FOV, which puts that line on the
 * bottom edge. At d = R / sin(fov/2) the top of the sphere is half a FOV above
 * the horizontal: the middle of the screen. On narrow views the camera backs
 * off further so the sphere's width fits inside `margin` of the frame.
 */
export function earthDomePose(radius: number, fovDeg: number, aspect = 1, margin = 0.9): Pose {
  const half = toRad(fovDeg) / 2;
  const tanH = Math.tan(half) * aspect * margin;
  const d = Math.max(radius / Math.sin(half), radius / (Math.cos(half) * tanH));
  return { position: [0, 0, d], target: [0, d * Math.tan(half), 0] };
}

/**
 * Where the dome sits on screen for `earthDomePose`, as fractions:
 * `top` is the dome's highest point from the top edge (0–1 of the height),
 * `halfWidth` its half-width at the horizon (0–1 of the width).
 */
export function domeProfile(radius: number, fovDeg: number, aspect = 1, margin = 0.9) {
  const half = toRad(fovDeg) / 2;
  const d = earthDomePose(radius, fovDeg, aspect, margin).position[2];
  const rise = Math.asin(radius / d) - half; // angle of the dome top from the view centre
  const top = (1 - Math.tan(rise) / Math.tan(half)) / 2;
  const halfWidth = radius / (d * Math.cos(half)) / (Math.tan(half) * aspect);
  return { top, halfWidth };
}

export type RingLabel = { text: string; angle: number };

/**
 * Lays labels around a ring of `radius`, spacing each by its length so long
 * names get more of the circle. Returns each label's centre angle (radians)
 * and one font size that fits everything, capped at `maxFontSize`.
 * `charWidth` is the average glyph advance in ems; `gapChars` the space
 * between labels, in characters.
 */
export function ringLayout(
  labels: readonly string[],
  radius: number,
  { maxFontSize = 0.12, charWidth = 0.62, gapChars = 3 } = {},
): { labels: RingLabel[]; fontSize: number } {
  if (labels.length === 0) return { labels: [], fontSize: maxFontSize };
  const spans = labels.map((text) => text.length + gapChars);
  const total = spans.reduce((sum, s) => sum + s, 0);
  const circumference = 2 * Math.PI * radius;
  const fontSize = Math.min(maxFontSize, circumference / (total * charWidth));

  let cursor = 0;
  const placed = labels.map((text, i) => {
    const span = spans[i] ?? 0;
    const angle = ((cursor + span / 2) / total) * 2 * Math.PI;
    cursor += span;
    return { text, angle };
  });
  return { labels: placed, fontSize };
}
