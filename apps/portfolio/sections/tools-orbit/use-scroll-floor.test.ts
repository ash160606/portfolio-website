import { describe, expect, it } from "vitest";
import { restingScroll } from "./use-scroll-floor";

describe("restingScroll", () => {
  it("puts a stage that fits at the top of the viewport", () => {
    // Stage 600 tall, 300 below the current view top, page scrolled to 1000.
    expect(restingScroll({ top: 300, bottom: 900 }, 1000, 800, 5000)).toBe(1300);
  });

  it("puts a taller stage's bottom on the viewport's bottom", () => {
    expect(restingScroll({ top: -200, bottom: 700 }, 1000, 800, 5000)).toBe(900);
  });

  it("never asks for more than the page can scroll, or less than zero", () => {
    expect(restingScroll({ top: 300, bottom: 900 }, 1000, 800, 1100)).toBe(1100);
    expect(restingScroll({ top: -500, bottom: -100 }, 100, 800, 5000)).toBe(0);
  });
});
