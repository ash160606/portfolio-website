"use client";

import type { TimelineEntry } from "@portfolio/content";
import { Button } from "@portfolio/ui/button";
import { Dialog } from "@portfolio/ui/dialog";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { domeProfile } from "../tools-orbit/camera";
import { EARTH_RADIUS, FOV } from "../tools-orbit/constants";
import { arcLengthAt, branchPath, buildBranch } from "./branch";
import { climbLayout, SWAY_NOISE, scrollToCenter, viewBottom } from "./layout";
import { Leaf, type LeafCopy } from "./leaf";

export type TimelineCopy = LeafCopy & { title: string; close: string };

const BRANCH_SEED = 2024;
/** How long the branch takes to grow to its full height when the timeline opens. */
const GROW_MS = 2600;

/**
 * The fullscreen climb. Rendered inside the Dialog.Root owned by OrbitClient,
 * while the R3F dome stays mounted behind it. On open the branch grows from
 * the top of the dome to its full height by itself; scrolling is free at any
 * time and moves the view up the branch, while `onShift` sinks the dome.
 */
export default function TimelineOverlay({
  entries,
  copy,
  reducedMotion,
  onShift,
}: {
  /** Newest first, as content exports it. */
  entries: TimelineEntry[];
  copy: TimelineCopy;
  reducedMotion: boolean;
  /** How far down (px) the dome should sit for the current view. */
  onShift: (px: number) => void;
}) {
  const oldestFirst = useMemo(() => [...entries].reverse(), [entries]);
  // Callback-ref state: Base UI mounts the popup's children after the first commit,
  // so measuring must wait until the node actually exists.
  const [scrollNode, setScrollNode] = useState<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  scroller.current = scrollNode;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [scrollTop, setScrollTop] = useState(0);
  const [growth, setGrowth] = useState(reducedMotion ? 1 : 0);

  // Track the viewport size of the popup.
  useLayoutEffect(() => {
    const node = scrollNode;
    if (!node) return;
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scrollNode]);

  // Grow the whole branch as soon as the timeline opens, independent of scrolling.
  useEffect(() => {
    if (reducedMotion) return setGrowth(1);
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / GROW_MS);
      setGrowth(t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2); // ease in-out
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  const layout = useMemo(() => {
    const aspect = size.height > 0 ? size.width / size.height : 1;
    return climbLayout(
      oldestFirst.length,
      size.width,
      size.height,
      domeProfile(EARTH_RADIUS, FOV, aspect),
    );
  }, [oldestFirst.length, size.width, size.height]);
  const branch = useMemo(
    () =>
      buildBranch({
        count: oldestFirst.length,
        seed: BRANCH_SEED,
        amplitude: layout.amplitude,
        height: layout.height,
        trunk: layout.trunk,
        noise: SWAY_NOISE,
        wobble: layout.wobble,
      }),
    [oldestFirst.length, layout],
  );

  const bottom = viewBottom(layout, size.height, scrollTop);
  /** Height the branch has grown to, world px. */
  const grown = layout.height * growth;
  const grownArc = branch.length > 0 ? arcLengthAt(branch, grown) / branch.length : 0;

  // SVG path in world px: x from the left edge, y down from the branch top.
  const path = useMemo(
    () => branchPath(branch.points, layout.centerX, layout.height),
    [branch.points, layout.centerX, layout.height],
  );

  // World y 0 (the branch base) starts on the dome; the dome sinks with it as the view rises.
  useEffect(() => {
    if (size.height > 0) onShift(Math.max(0, size.height + bottom - layout.baseScreenY));
  }, [bottom, size.height, layout.baseScreenY, onShift]);

  const onScroll = useCallback(() => {
    const node = scroller.current;
    if (node) setScrollTop(node.scrollTop);
  }, []);

  // Keyboard users: focusing a leaf climbs to it.
  const reveal = useCallback(
    (y: number) => {
      const node = scroller.current;
      if (!node) return;
      node.scrollTo({
        top: scrollToCenter(layout, size.height, y),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [layout, size.height, reducedMotion],
  );

  const ready = size.width > 0;

  return (
    <Dialog.Portal>
      <Dialog.Popup variant="fullscreen" className="z-50 text-text">
        <div
          ref={setScrollNode}
          onScroll={onScroll}
          className="absolute inset-0 overflow-y-auto overscroll-contain"
        >
          {/* Scroll spacer: one scrolled px climbs one world px. */}
          <div style={{ height: size.height + layout.scrollDistance }}>
            <div className="sticky top-0 h-dvh w-full overflow-hidden">
              {/* World layer: world y maps to screen y = height - (y - bottom). */}
              <div
                className="absolute inset-x-0 top-0"
                style={{ transform: `translateY(${size.height + bottom}px)` }}
              >
                {ready && (
                  // The branch: one green stroke, grown by revealing a fraction of its length.
                  <svg
                    aria-hidden
                    className="pointer-events-none absolute left-0 overflow-visible"
                    style={{ top: -layout.height }}
                    width={size.width}
                    height={layout.height}
                  >
                    <path
                      d={path}
                      pathLength={1}
                      className="fill-none stroke-accent"
                      strokeWidth={layout.pipeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="1 1"
                      strokeDashoffset={1 - grownArc}
                    />
                  </svg>
                )}
                <ol className="absolute inset-x-0 top-0">
                  {ready &&
                    oldestFirst.map((entry, i) => {
                      const node = branch.nodes[i];
                      if (!node) return null;
                      const side = layout.mobile ? "right" : node.side;
                      const pipeEdge = layout.centerX + node.x;
                      const half = layout.pipeWidth / 2;
                      const position =
                        side === "right"
                          ? { left: pipeEdge + half + layout.stem }
                          : { right: size.width - (pipeEdge - half) + layout.stem };
                      return (
                        <Leaf
                          key={entry.id}
                          entry={entry}
                          side={side}
                          stem={layout.stem}
                          shown={grown >= node.y}
                          copy={copy}
                          onFocus={() => reveal(node.y)}
                          style={{ ...position, top: -node.y, width: layout.leafWidth }}
                        />
                      );
                    })}
                </ol>
              </div>
            </div>
          </div>
        </div>

        <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 md:p-6">
          <Dialog.Title className="rounded-button bg-surface-raised/85 px-4 py-2 shadow-emboss-soft">
            {copy.title}
          </Dialog.Title>
          <Dialog.Close
            render={<Button variant="secondary" size="sm" className="pointer-events-auto" />}
          >
            {copy.close}
          </Dialog.Close>
        </header>
      </Dialog.Popup>
    </Dialog.Portal>
  );
}
