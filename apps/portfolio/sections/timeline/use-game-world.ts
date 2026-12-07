"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import type { GameView } from "./bear-game";
import type { Branch } from "./branch";
import type { Platform } from "./game";
import { type ClimbLayout, leafBox, scrollToPlatform, viewBottom } from "./layout";

type World = {
  layout: ClimbLayout;
  branch: Branch;
  /** Height the branch has grown to, world px. */
  grown: number;
  viewportHeight: number;
  viewportWidth: number;
};

/**
 * What the game reads every frame (tile tops, the visible area) and the scroll
 * that follows the bear. Reads go through a ref, so the game never re-renders
 * the overlay. Leaf heights are cached by a ResizeObserver instead of being
 * measured every frame.
 */
export function useGameWorld(
  world: World,
  scroller: RefObject<HTMLElement | null>,
  reducedMotion: boolean,
  /** Syncs the world layers to a scroll set from code, without waiting for the scroll event. */
  afterScroll: () => void,
) {
  const worldRef = useRef(world);
  worldRef.current = world;

  const leafHeights = useRef<number[]>([]);
  const leafIndex = useRef(new Map<Element, number>());
  const observer = useRef<ResizeObserver | null>(null);

  useEffect(() => () => observer.current?.disconnect(), []);

  /** Ref callback for leaf `index`: tracks its height for the platform tops. */
  const registerLeaf = useCallback((index: number, node: HTMLElement | null) => {
    if (!node) return;
    leafIndex.current.set(node, index);
    observer.current ??= new ResizeObserver((entries) => {
      for (const entry of entries) {
        const leaf = leafIndex.current.get(entry.target);
        if (leaf !== undefined) {
          leafHeights.current[leaf] = (entry.target as HTMLElement).offsetHeight;
        }
      }
    });
    observer.current.observe(node);
  }, []);

  /** Top edges of the leaves that have grown in. Each tile is centred on its node. */
  const getPlatforms = useCallback((): Platform[] => {
    const { layout, branch, grown } = worldRef.current;
    const platforms: Platform[] = [];
    branch.nodes.forEach((node, index) => {
      const height = leafHeights.current[index];
      if (height === undefined || grown < node.y) return;
      const box = leafBox(layout, node);
      platforms.push({ index, left: box.left, right: box.right, y: node.y + height / 2 });
    });
    return platforms;
  }, []);

  /** The visible world area, read straight from the scroller so it is never a frame stale. */
  const getView = useCallback((): GameView => {
    const { layout, viewportHeight, viewportWidth } = worldRef.current;
    const scrollTop = scroller.current?.scrollTop ?? layout.scrollDistance;
    const bottom = viewBottom(
      layout,
      viewportHeight,
      Math.max(0, layout.scrollDistance - scrollTop),
    );
    return { left: 0, right: viewportWidth, bottom, top: bottom + viewportHeight };
  }, [scroller]);

  /** Scrolls so `platform` sits a little below the middle of the screen. */
  const scrollToTile = useCallback(
    (platform: Platform) => {
      const { layout, viewportHeight } = worldRef.current;
      scroller.current?.scrollTo({
        top: layout.scrollDistance - scrollToPlatform(layout, viewportHeight, platform.y),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [scroller, reducedMotion],
  );

  /**
   * Keeps a falling bear at world y `y` exactly `margin` px above the bottom
   * edge, moving the view with it every frame (never in jumps). Then
   * `afterScroll` moves the world layers in the same frame.
   */
  const followBear = useCallback(
    (y: number, margin: number) => {
      const node = scroller.current;
      if (!node) return;
      const { layout, viewportHeight } = worldRef.current;
      const at = 1 - margin / Math.max(1, viewportHeight);
      const top = layout.scrollDistance - scrollToPlatform(layout, viewportHeight, y, at);
      if (top <= node.scrollTop) return;
      node.scrollTop = top;
      afterScroll();
    },
    [scroller, afterScroll],
  );

  const scrollToFirstTile = useCallback(() => {
    const first = getPlatforms().find((p) => p.index === 0);
    if (first) scrollToTile(first);
  }, [getPlatforms, scrollToTile]);

  return { registerLeaf, getPlatforms, getView, scrollToTile, followBear, scrollToFirstTile };
}
