"use client";

import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";
import { type BootSnapshot, snapshot, subscribe } from "./boot";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** True when the user asked the OS for reduced motion. Updates live. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(reducedMotionQuery);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

/** True while any part of `ref` is on screen. Used to pause the render loop. */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      {
        rootMargin: "100px",
      },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Reads a colour token from tokens.css at runtime, so the 3D scene uses the
 * same palette as the page without repeating any raw values.
 */
export function readToken(name: `--pf-${string}`): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const serverBoot: BootSnapshot = { done: 0, total: 0, lifted: false };

/** Live cold-start progress. The server always renders the loading state. */
export function useBootSnapshot(): BootSnapshot {
  return useSyncExternalStore(subscribe, snapshot, () => serverBoot);
}
