/**
 * Timeline mini game physics: the bear runs and jumps between leaf tiles.
 * Pure (no DOM, no React), so Vitest can drive it frame by frame.
 *
 * Space: world px, the same as branch.ts and layout.ts. x is screen x, y
 * points up, and the bear's position is its feet (the sprite's anchor).
 */
import { HITBOX } from "../../lib/bear";

/** A one-way platform: the top edge of a leaf tile. */
export type Platform = { index: number; left: number; right: number; y: number };

export type Input = { left: boolean; right: boolean; jump: boolean };

export type Bear = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Platform index the bear stands on, or null in the air. */
  grounded: number | null;
  facing: 1 | -1;
  /** Jump was held last step: a jump needs a fresh press. */
  jumpHeld: boolean;
};

export type Physics = {
  gravity: number;
  jumpSpeed: number;
  runSpeed: number;
  /** Half the hitbox width, px. */
  halfWidth: number;
  /** Hitbox height, px. */
  height: number;
};

/** Horizontal play area in world px: the bear cannot walk past its edges. */
export type Bounds = { left: number; right: number };

export type StepResult = { bear: Bear; landed: number | null; fell: boolean };

export const GRAVITY = 2600;
export const RUN_SPEED = 280;
/** Extra height above the highest rise between tiles, on top of the bear's own height. */
export const JUMP_MARGIN = 40;
/** Longest physics step, s. Long frames are split so fast falls never skip a platform. */
const MAX_DT = 1 / 120;

/**
 * Physics for a sprite drawn at `scale`, able to clear `rise` px: the largest
 * height difference between one tile top and the next. The jump apex is
 * rise + the bear's height + JUMP_MARGIN above take-off.
 */
export function physicsFor(rise: number, scale: number): Physics {
  const height = HITBOX.h * scale;
  const apex = Math.max(0, rise) + height + JUMP_MARGIN;
  return {
    gravity: GRAVITY,
    jumpSpeed: Math.sqrt(2 * GRAVITY * apex),
    runSpeed: RUN_SPEED,
    halfWidth: (HITBOX.w * scale) / 2,
    height,
  };
}

/** Largest rise from one tile top to the next tile's top, in index order. */
export function maxRise(platforms: readonly Platform[]): number {
  const sorted = [...platforms].sort((a, b) => a.index - b.index);
  let rise = 0;
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1];
    const b = sorted[i];
    if (a && b) rise = Math.max(rise, b.y - a.y);
  }
  return rise;
}

/** A bear standing still in the middle of `platform`. */
export function spawn(platform: Platform): Bear {
  return {
    x: (platform.left + platform.right) / 2,
    y: platform.y,
    vx: 0,
    vy: 0,
    grounded: platform.index,
    facing: 1,
    jumpHeld: false,
  };
}

const overlaps = (bear: Bear, p: Platform, halfWidth: number) =>
  bear.x + halfWidth > p.left && bear.x - halfWidth < p.right;

function substep(
  bear: Bear,
  input: Input,
  dt: number,
  platforms: readonly Platform[],
  bounds: Bounds,
  physics: Physics,
): { bear: Bear; landed: number | null } {
  const next = { ...bear };
  let landed: number | null = null;

  const direction = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  next.vx = direction * physics.runSpeed;
  if (direction !== 0) next.facing = direction > 0 ? 1 : -1;

  // Still on its platform? Walking past the edge starts a fall.
  if (next.grounded !== null) {
    const standing = platforms.find((p) => p.index === next.grounded);
    if (!standing || !overlaps(next, standing, physics.halfWidth)) next.grounded = null;
    else next.y = standing.y;
  }

  if (next.grounded !== null && input.jump && !bear.jumpHeld) {
    next.vy = physics.jumpSpeed;
    next.grounded = null;
  }
  next.jumpHeld = input.jump;

  next.x += next.vx * dt;
  next.x = Math.min(
    bounds.right - physics.halfWidth,
    Math.max(bounds.left + physics.halfWidth, next.x),
  );

  if (next.grounded === null) {
    next.vy -= physics.gravity * dt;
    const fromY = next.y;
    const toY = next.y + next.vy * dt;
    next.y = toY;
    // One-way platforms: land only while falling, when the feet cross a top edge.
    if (next.vy <= 0) {
      let best: Platform | null = null;
      for (const p of platforms) {
        if (fromY >= p.y && toY <= p.y && overlaps(next, p, physics.halfWidth)) {
          if (!best || p.y > best.y) best = p;
        }
      }
      if (best) {
        next.y = best.y;
        next.vy = 0;
        next.grounded = best.index;
        landed = best.index;
      }
    }
  }

  return { bear: next, landed };
}

/** Advances the bear by `dt` seconds. `fell` means it dropped below the lowest tile. */
export function step(
  bear: Bear,
  input: Input,
  dt: number,
  platforms: readonly Platform[],
  bounds: Bounds,
  physics: Physics,
): StepResult {
  let current = bear;
  let landed: number | null = null;
  let left = Math.max(0, dt);
  while (left > 0) {
    const slice = Math.min(MAX_DT, left);
    const result = substep(current, input, slice, platforms, bounds, physics);
    current = result.bear;
    if (result.landed !== null) landed = result.landed;
    left -= slice;
  }
  // Dropping onto lower tiles is allowed; only falling past the lowest one ends the game.
  const lowest = platforms.reduce((min, p) => Math.min(min, p.y), Number.POSITIVE_INFINITY);
  const fell = platforms.length > 0 && current.y + physics.height < lowest;
  return { bear: current, landed, fell };
}

/**
 * Which `jump` frame to show in the air, from vertical speed:
 * 1 rising, 2 near the top, 3 falling. (0 crouch and 4 land are shown
 * briefly on take-off and landing by the renderer.)
 */
export function airFrame(vy: number, jumpSpeed: number): 1 | 2 | 3 {
  const near = jumpSpeed * 0.3;
  if (vy > near) return 1;
  if (vy < -near) return 3;
  return 2;
}
