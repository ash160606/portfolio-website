/**
 * Sizes for the timeline climb, derived from the viewport. Pure, so it is
 * tested alongside branch.ts.
 */
export type ClimbLayout = {
  mobile: boolean;
  /** Screen x of the branch centre line. */
  centerX: number;
  amplitude: number;
  /** Free side-to-side noise on top of the sway, px. */
  wobble: number;
  /** Furthest the branch centre line can stray from centerX, px. */
  reach: number;
  pipeWidth: number;
  /** Height of one bend (one leaf), px. */
  bend: number;
  /** Straight trunk before the first leaf, px. */
  trunk: number;
  /** Total world height, px. */
  height: number;
  stem: number;
  leafWidth: number;
  /** Screen y (from the top) where the branch base sits when the climb starts. */
  baseScreenY: number;
  /** Scroll distance from base to top: one scrolled px moves the view one world px. */
  scrollDistance: number;
};

export const MOBILE_BREAKPOINT = 760;

/** Must match the `noise` passed to buildBranch: the sway's amplitude wanders by this fraction. */
export const SWAY_NOISE = 0.2;

/** Where the Earth dome sits on screen, as fractions (see domeProfile in tools-orbit/camera.ts). */
export type DomeProfile = { top: number; halfWidth: number };

export function climbLayout(
  count: number,
  width: number,
  height: number,
  dome: DomeProfile = { top: 0.5, halfWidth: 0.45 },
): ClimbLayout {
  const mobile = width < MOBILE_BREAKPOINT;
  const pipeWidth = mobile ? 7 : 10;
  // Mostly straight up: a shallow sway with noise.
  const amplitude = mobile ? 7 : Math.min(width * 0.02, 30);
  const wobble = amplitude * 0.15;
  const reach = amplitude * (1 + SWAY_NOISE) + wobble;
  const centerX = mobile ? 40 : width / 2;
  const stem = mobile ? 18 : 28;
  const bend = Math.max(mobile ? 320 : 280, height * (mobile ? 0.55 : 0.45));
  const trunk = height * 0.3;
  const worldHeight = trunk + count * bend + height * 0.35;
  const leafWidth = mobile
    ? width - (centerX + reach + pipeWidth / 2 + stem) - 16
    : Math.min(352, width / 2 - reach - pipeWidth / 2 - stem - 24);
  // The base sits on the dome's silhouette right under the branch (a half-ellipse on screen),
  // sunk a little so the branch reads as rooted.
  const domeHeight = height * (1 - dome.top);
  const across = (centerX - width / 2) / Math.max(1, dome.halfWidth * width);
  const baseScreenY = Math.min(
    height,
    height - domeHeight * Math.sqrt(Math.max(0, 1 - across * across)) + pipeWidth * 0.25,
  );
  // bottom (world y at the viewport's bottom edge) runs from -(height - baseScreenY) to worldHeight - height.
  const scrollDistance = Math.max(0, worldHeight - height + (height - baseScreenY));
  return {
    mobile,
    centerX,
    amplitude,
    wobble,
    reach,
    pipeWidth,
    bend,
    trunk,
    height: worldHeight,
    stem,
    leafWidth,
    baseScreenY,
    scrollDistance,
  };
}

/** World y at the viewport's bottom edge for a scroll position. */
export function viewBottom(layout: ClimbLayout, viewportHeight: number, scrollTop: number) {
  return -(viewportHeight - layout.baseScreenY) + scrollTop;
}

/** Scroll position that centres world y `y` in the viewport. */
export function scrollToCenter(layout: ClimbLayout, viewportHeight: number, y: number) {
  const bottom = y - viewportHeight / 2;
  return Math.min(
    layout.scrollDistance,
    Math.max(0, bottom + (viewportHeight - layout.baseScreenY)),
  );
}
