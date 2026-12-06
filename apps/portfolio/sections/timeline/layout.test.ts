import { describe, expect, it } from "vitest";
import { climbLayout, scrollToCenter, viewBottom } from "./layout";

describe("climbLayout", () => {
  it("centres the branch on desktop and moves it left on mobile", () => {
    expect(climbLayout(10, 1280, 800).centerX).toBe(640);
    const mobile = climbLayout(10, 375, 812);
    expect(mobile.mobile).toBe(true);
    expect(mobile.centerX).toBeLessThan(60);
  });

  it("keeps leaves on screen", () => {
    for (const [w, h] of [
      [375, 812],
      [768, 1024],
      [1280, 800],
      [2560, 1440],
    ] as const) {
      const l = climbLayout(10, w, h);
      expect(l.leafWidth).toBeGreaterThan(200);
      const rightEdge = l.centerX + l.reach + l.pipeWidth / 2 + l.stem + l.leafWidth;
      expect(rightEdge).toBeLessThanOrEqual(w);
    }
  });

  it("starts with the base on screen and ends with the top at the top edge", () => {
    const h = 800;
    const l = climbLayout(10, 1280, h);
    const start = viewBottom(l, h, 0);
    expect(h - (0 - start)).toBeCloseTo(l.baseScreenY); // base's screen y
    const end = viewBottom(l, h, l.scrollDistance);
    expect(end + h).toBeCloseTo(l.height);
  });

  it("roots the base on the dome: at its top when centred, lower toward its edge", () => {
    const h = 800;
    const centred = climbLayout(10, 1280, h, { top: 0.5, halfWidth: 0.4 });
    expect(centred.baseScreenY).toBeCloseTo(h * 0.5 + centred.pipeWidth * 0.25);
    const side = climbLayout(10, 375, h, { top: 0.7, halfWidth: 0.9 });
    expect(side.baseScreenY).toBeGreaterThan(h * 0.7);
    expect(side.baseScreenY).toBeLessThanOrEqual(h);
  });

  it("scrollToCenter puts a world y in the middle, clamped to the range", () => {
    const h = 800;
    const l = climbLayout(10, 1280, h);
    const y = l.trunk + 3 * l.bend;
    const top = scrollToCenter(l, h, y);
    expect(viewBottom(l, h, top) + h / 2).toBeCloseTo(y);
    expect(scrollToCenter(l, h, -1000)).toBe(0);
    expect(scrollToCenter(l, h, 1e9)).toBe(l.scrollDistance);
  });
});
