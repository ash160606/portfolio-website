"use client";

import { type RefObject, useEffect } from "react";

/**
 * While `active`, the page cannot scroll past the bottom of `ref`: the element's
 * bottom edge stays at or below the viewport's bottom. Scrolling up stays free.
 * If the page is already past that point when it activates, it holds there
 * instead of jumping.
 *
 * Wheel and touch scrolling down are cancelled at the floor (no jitter); any
 * other scroll (keyboard, scrollbar) is clamped back.
 */
export function useScrollFloor(ref: RefObject<Element | null>, active: boolean) {
  useEffect(() => {
    const node = ref.current;
    if (!active || !node) return;

    let floor = 0;
    const measure = () => {
      const bottom = node.getBoundingClientRect().bottom + window.scrollY;
      floor = Math.max(window.scrollY, bottom - window.innerHeight);
    };
    const atFloor = () => window.scrollY >= floor - 1;
    const clamp = () => {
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
      measure();
      clamp();
    };

    measure();
    window.addEventListener("scroll", clamp, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", clamp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("resize", onResize);
    };
  }, [ref, active]);
}
