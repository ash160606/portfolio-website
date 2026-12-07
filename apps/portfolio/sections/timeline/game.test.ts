import { describe, expect, it } from "vitest";
import {
  airFrame,
  type Bear,
  type Bounds,
  type Input,
  maxRise,
  type Platform,
  physicsFor,
  spawn,
  step,
} from "./game";
import { climbLayout } from "./layout";

const none: Input = { left: false, right: false, jump: false };
const wide: Bounds = { left: -1e6, right: 1e6 };

/** Runs `seconds` of game time at 60 fps; returns every landing and the final state. */
function run(
  bear: Bear,
  platforms: Platform[],
  seconds: number,
  input: (t: number) => Input,
  bounds = wide,
) {
  const physics = physicsFor(maxRise(platforms), 2);
  const landings: number[] = [];
  let fell = false;
  let t = 0;
  let current = bear;
  while (t < seconds && !fell) {
    const result = step(current, input(t), 1 / 60, platforms, bounds, physics);
    current = result.bear;
    if (result.landed !== null) landings.push(result.landed);
    fell = result.fell;
    t += 1 / 60;
  }
  return { bear: current, landings, fell, physics };
}

describe("game physics", () => {
  const floor: Platform = { index: 0, left: 0, right: 400, y: 0 };

  it("falls under gravity and lands on the platform below", () => {
    const start: Bear = { ...spawn(floor), y: 300, grounded: null };
    const { bear, landings } = run(start, [floor], 2, () => none);
    expect(landings).toEqual([0]);
    expect(bear.y).toBe(0);
    expect(bear.grounded).toBe(0);
  });

  it("jumps through a platform from below and lands on top of it", () => {
    const above: Platform = { index: 1, left: 0, right: 400, y: 200 };
    const { bear, landings } = run(spawn(floor), [floor, above], 3, (t) => ({
      ...none,
      jump: t < 0.05,
    }));
    expect(landings).toContain(1);
    expect(bear.grounded).toBe(1);
  });

  it("can always reach the next tile, across the stalk, at every layout size", () => {
    for (const [w, h] of [
      [375, 812],
      [768, 1024],
      [1280, 800],
      [2560, 1440],
    ] as const) {
      const l = climbLayout(10, w, h);
      // Two tiles a bend apart on opposite sides of the centre line (one side on mobile).
      const gap = l.reach + l.pipeWidth / 2 + l.stem;
      const lower: Platform = {
        index: 0,
        left: l.centerX + gap,
        right: l.centerX + gap + l.leafWidth,
        y: 1000,
      };
      const upper: Platform = l.mobile
        ? { ...lower, index: 1, y: 1000 + l.bend }
        : {
            index: 1,
            left: l.centerX - gap - l.leafWidth,
            right: l.centerX - gap,
            y: 1000 + l.bend,
          };
      // Start at the tile's inner end and jump toward the other side.
      const start: Bear = { ...spawn(lower), x: lower.left + 20 };
      const { bear } = run(start, [lower, upper], 4, (t) => ({
        left: !l.mobile && t > 0.02 && t < 0.9, // let go before landing
        right: false,
        jump: t < 0.05,
      }));
      expect(bear.grounded, `${w}×${h}`).toBe(1);
    }
  });

  it("cannot walk past the screen edge", () => {
    const bounds: Bounds = { left: 0, right: 300 };
    const { bear, fell } = run(spawn(floor), [floor], 3, () => ({ ...none, right: true }), bounds);
    expect(fell).toBe(false);
    expect(bear.x).toBeLessThanOrEqual(300);
    expect(bear.grounded).toBe(0);
  });

  it("drops off a tile onto a lower one, and only falling past the lowest tile ends the game", () => {
    const lower: Platform = { index: 0, left: 0, right: 200, y: 0 };
    const upper: Platform = { index: 1, left: 300, right: 500, y: 400 };
    const drop = run(spawn(upper), [lower, upper], 3, (t) => ({ ...none, left: t < 0.8 }));
    expect(drop.fell).toBe(false);
    expect(drop.landings).toContain(0);
    const off = run(spawn(lower), [lower], 3, () => ({ ...none, right: true }));
    expect(off.fell).toBe(true);
  });

  it("a jump needs a fresh press", () => {
    const { landings } = run(spawn(floor), [floor], 3, () => ({ ...none, jump: true }));
    expect(landings).toEqual([0]); // one jump, one landing
  });

  it("picks the air frame from vertical speed", () => {
    const { jumpSpeed } = physicsFor(300, 2);
    expect(airFrame(jumpSpeed, jumpSpeed)).toBe(1);
    expect(airFrame(0, jumpSpeed)).toBe(2);
    expect(airFrame(-jumpSpeed, jumpSpeed)).toBe(3);
  });
});
