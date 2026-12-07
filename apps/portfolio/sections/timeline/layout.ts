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

/** Where the Earth dome sits on screen, in viewport px. */
export type DomeBox = {
  /** Screen x of the dome's centre. */
  centerX: number;
  /** Screen y of the equator (the dome's flat base). */
  horizon: number;
  /** Screen y of the dome's highest point. */
  top: number;
  /** Half the dome's width at the horizon. */
  halfWidth: number;
};

export function climbLayout(
  count: number,
  width: number,
  height: number,
  dome: DomeBox = {
    centerX: width / 2,
    horizon: height,
    top: height / 2,
    halfWidth: width * 0.45,
  },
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
  const across = (centerX - dome.centerX) / Math.max(1, dome.halfWidth);
  const rise = (dome.horizon - dome.top) * Math.sqrt(Math.max(0, 1 - across * across));
  const baseScreenY = Math.min(height, dome.horizon - rise + pipeWidth * 0.25);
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

/** A leaf tile's side and horizontal extent, in screen px. Shared by leaf placement and the game. */
export function leafBox(
  layout: ClimbLayout,
  node: { x: number; side: "left" | "right" },
): { side: "left" | "right"; left: number; right: number } {
  const side = layout.mobile ? "right" : node.side;
  const pipeEdge = layout.centerX + node.x;
  const half = layout.pipeWidth / 2;
  const left =
    side === "right"
      ? pipeEdge + half + layout.stem
      : pipeEdge - half - layout.stem - layout.leafWidth;
  return { side, left, right: left + layout.leafWidth };
}

/** Scroll position that puts world y `y` at `at` (0 top, 1 bottom) of the viewport, clamped. */
export function scrollToPlatform(
  layout: ClimbLayout,
  viewportHeight: number,
  y: number,
  at = 0.65,
) {
  const bottom = y - (1 - at) * viewportHeight;
  return Math.min(
    layout.scrollDistance,
    Math.max(0, bottom + (viewportHeight - layout.baseScreenY)),
  );
}
