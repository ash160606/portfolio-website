import type { Orbit } from "./camera";

/** Scene sizes. The timeline reads FOV and EARTH_RADIUS to line its branch up with the Earth dome. */
export const FOV = 30;
export const EARTH_RADIUS = 2.2;
export const MOON_RADIUS = 0.65;
/** A moon's equator text ring. */
export const RING_RADIUS = 1.07;
/** Earth's title ring, just off its surface. */
export const EARTH_RING_RADIUS = EARTH_RADIUS * 1.18;
/** Radians per second. */
export const EARTH_SPIN = 0.05;

/**
 * One orbit per tool group, in content order. The far side tilts up, so a moon
 * passes over Earth instead of behind it, and `sweep` hurries it across.
 */
export const ORBITS: Orbit[] = [
  { radius: 3.8, speed: 0.32, phase: 0.4, tilt: -0.4, sweep: 0.55 },
  { radius: 4.7, speed: 0.24, phase: 2.5, tilt: -0.26, sweep: 0.55 },
  { radius: 5.6, speed: 0.18, phase: 4.4, tilt: -0.16, sweep: 0.55 },
];
