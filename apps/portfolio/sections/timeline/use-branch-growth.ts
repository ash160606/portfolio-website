"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

const GROW_MS = 2600;
const COLLAPSE_MS = 1400;

/** Cubic ease in-out, 0..1. */
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * How much of the branch has grown, 0..1. It grows by itself on open. While
 * `collapsing`, it shrinks back from wherever it is and slides the scroller to
 * the base, then calls `onCollapsed`.
 */
export function useBranchGrowth({
  collapsing,
  reducedMotion,
  scroller,
  climbRef,
  onCollapsed,
}: {
  collapsing: boolean;
  reducedMotion: boolean;
  scroller: RefObject<HTMLElement | null>;
  /** Current climb in px, read when the collapse starts. */
  climbRef: RefObject<number>;
  onCollapsed?: () => void;
}): number {
  const [growth, setGrowth] = useState(reducedMotion ? 1 : 0);
  const growthRef = useRef(growth);
  growthRef.current = growth;
  const onCollapsedRef = useRef(onCollapsed);
  onCollapsedRef.current = onCollapsed;

  useEffect(() => {
    if (collapsing) return;
    if (reducedMotion) return setGrowth(1);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / GROW_MS);
      setGrowth(easeInOut(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion, collapsing]);

  useEffect(() => {
    if (!collapsing) return;
    if (reducedMotion) {
      onCollapsedRef.current?.();
      return;
    }
    const fromGrowth = growthRef.current;
    const fromClimb = climbRef.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / COLLAPSE_MS);
      const remaining = 1 - easeInOut(t);
      setGrowth(fromGrowth * remaining);
      const node = scroller.current;
      if (node) node.scrollTop = node.scrollHeight - node.clientHeight - fromClimb * remaining;
      if (t < 1) frame = requestAnimationFrame(tick);
      else onCollapsedRef.current?.();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [collapsing, reducedMotion, scroller, climbRef]);

  return growth;
}
