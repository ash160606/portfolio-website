"use client";

import { type RefObject, useEffect } from "react";

/**
 * Scroll position that shows all of an element: its top at the viewport's top,
 * or, if it is taller than the viewport, its bottom at the viewport's bottom.
 * Clamped to what the page can actually scroll to.
 */
export function restingScroll(
  rect: { top: number; bottom: number },
  scrollY: number,
  viewportHeight: number,
  maxScroll: number,
): number {
  const top = rect.top + scrollY;
  const bottom = rect.bottom + scrollY;
  return Math.min(Math.max(0, maxScroll), Math.max(0, top, bottom - viewportHeight));
}

/** How long a smooth snap may take before the floor takes over regardless. */
const SNAP_TIMEOUT_MS = 1200;

/**
 * While `active`, the page glides to the element's resting position and cannot
 * scroll further down than it; scrolling up stays free. Wheel and touch are
 * cancelled at the floor, anything else is clamped back.
 */
export function useScrollFloor(
  ref: RefObject<Element | null>,
  active: boolean,
  reducedMotion = false,
) {
  useEffect(() => {
    const node = ref.current;
    if (!active || !node) return;

    let floor = 0;
    const measure = () => {
      const root = document.documentElement;
      floor = restingScroll(
        node.getBoundingClientRect(),
        window.scrollY,
        window.innerHeight,
        root.scrollHeight - window.innerHeight,
      );
    };

    // While the page glides to the floor, clamping would cut the glide short.
    let snapping = false;
    let snapTimer = 0;
    const endSnap = () => {
      snapping = false;
      window.clearTimeout(snapTimer);
    };

    const atFloor = () => window.scrollY >= floor - 1;
    const clamp = () => {
      if (snapping) {
        if (Math.abs(window.scrollY - floor) <= 1) endSnap();
        return;
      }
      if (window.scrollY > floor) window.scrollTo({ top: floor, behavior: "instant" });
    };

    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 0 && atFloor()) event.preventDefault();
    };
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY ?? touchY;
      // Finger moving up scrolls the page down.
      if (y < touchY && atFloor()) event.preventDefault();
      touchY = y;
    };
    const onResize = () => {
      endSnap();
      measure();
      clamp();
    };

    measure();
    if (Math.abs(window.scrollY - floor) > 1) {
      if (reducedMotion) {
        window.scrollTo({ top: floor, behavior: "instant" });
      } else {
        snapping = true;
        snapTimer = window.setTimeout(() => {
          endSnap();
          clamp();
        }, SNAP_TIMEOUT_MS);
        window.scrollTo({ top: floor, behavior: "smooth" });
      }
    }
    window.addEventListener("scroll", clamp, { passive: true });
    window.addEventListener("scrollend", endSnap);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("resize", onResize);
    return () => {
      endSnap();
      window.removeEventListener("scroll", clamp);
      window.removeEventListener("scrollend", endSnap);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
    };
  }, [ref, active, reducedMotion]);
}
