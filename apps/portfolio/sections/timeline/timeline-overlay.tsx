"use client";

import type { TimelineEntry } from "@portfolio/content";
import { Button } from "@portfolio/ui/button";
import { Dialog } from "@portfolio/ui/dialog";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { domeProfile } from "../tools-orbit/camera";
import { EARTH_RADIUS, FOV } from "../tools-orbit/constants";
import { BearGame, type GameView } from "./bear-game";
import { arcLengthAt, branchPath, buildBranch } from "./branch";
import type { Input, Platform } from "./game";
import { GameControls, type GameControlsCopy } from "./game-controls";
import { GameSwitch } from "./game-switch";
import {
  climbLayout,
  leafBox,
  SWAY_NOISE,
  scrollToCenter,
  scrollToPlatform,
  viewBottom,
} from "./layout";
import { Leaf, type LeafCopy } from "./leaf";

export type TimelineCopy = LeafCopy & {
  title: string;
  close: string;
  game: GameControlsCopy & { toggle: string; hint: string };
};

/** off: no bear. on: playing. leaving: the bear is being carried off the top of the screen. */
type GameMode = "off" | "on" | "leaving";

const BRANCH_SEED = 2024;
/** How long the branch takes to grow to its full height when the timeline opens. */
const GROW_MS = 2600;

/**
 * The fullscreen climb. Rendered inside the Dialog.Root owned by OrbitClient,
 * while the R3F dome stays mounted behind it. On open the branch grows from
 * the top of the dome to its full height by itself; scrolling is free at any
 * time and moves the view up the branch. Earth holds still in `domeBox`.
 */
export default function TimelineOverlay({
  entries,
  copy,
  reducedMotion,
  domeBox,
}: {
  /** Newest first, as content exports it. */
  entries: TimelineEntry[];
  copy: TimelineCopy;
  reducedMotion: boolean;
  /** The Earth canvas's box in viewport px, pinned while climbing. Defaults to the full viewport. */
  domeBox?: { left: number; top: number; width: number; height: number } | null;
}) {
  const oldestFirst = useMemo(() => [...entries].reverse(), [entries]);
  // Callback-ref state: Base UI mounts the popup's children after the first commit,
  // so measuring must wait until the node actually exists.
  const [scrollNode, setScrollNode] = useState<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  scroller.current = scrollNode;
  const [size, setSize] = useState({ width: 0, height: 0 });
  /**
   * How far the view has climbed, px (0 = at the base). The scroll direction is
   * reversed: the page starts scrolled to the bottom, and scrolling up climbs,
   * so climb = scrollDistance − scrollTop.
   */
  const [climb, setClimb] = useState(0);
  const climbRef = useRef(0);
  const [growth, setGrowth] = useState(reducedMotion ? 1 : 0);
  const [game, setGame] = useState<GameMode>("off");
  const input = useRef<Input>({ left: false, right: false, jump: false });
  const leafNodes = useRef<(HTMLLIElement | null)[]>([]);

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

  // The branch roots on the dome where Earth actually is: equator on the canvas's bottom edge.
  const domeLeft = domeBox?.left ?? 0;
  const domeTop = domeBox?.top ?? 0;
  const domeWidth = domeBox?.width ?? size.width;
  const domeHeight = domeBox?.height ?? size.height;
  const dome = useMemo(() => {
    const profile = domeProfile(EARTH_RADIUS, FOV, domeWidth / Math.max(1, domeHeight));
    return {
      centerX: domeLeft + domeWidth / 2,
      horizon: domeTop + domeHeight,
      top: domeTop + domeHeight * profile.top,
      halfWidth: profile.halfWidth * domeWidth,
    };
  }, [domeLeft, domeTop, domeWidth, domeHeight]);
  const layout = useMemo(
    () => climbLayout(oldestFirst.length, size.width, size.height, dome),
    [oldestFirst.length, size.width, size.height, dome],
  );
  // Earth sits in front of the branch: the stalk is masked out inside the dome's silhouette
  // (a half-ellipse above the equator) and shows everywhere else, including below the horizon.
  const earthMask = `radial-gradient(${dome.halfWidth}px ${dome.horizon - dome.top}px at ${dome.centerX}px ${dome.horizon}px, transparent 99%, black 100%), linear-gradient(to bottom, transparent ${dome.horizon}px, black ${dome.horizon}px)`;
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

  const bottom = viewBottom(layout, size.height, climb);

  // Keep the scroll position matched to the climb: at the bottom when the timeline opens,
  // and on the same spot of the branch when the layout (and so the scroll range) changes.
  useLayoutEffect(() => {
    if (scrollNode && size.height > 0) {
      scrollNode.scrollTop = layout.scrollDistance - climbRef.current;
    }
  }, [scrollNode, size.height, layout.scrollDistance]);
  /** Height the branch has grown to, world px. */
  const grown = layout.height * growth;
  const grownArc = branch.length > 0 ? arcLengthAt(branch, grown) / branch.length : 0;

  // SVG path in world px: x from the left edge, y down from the branch top.
  const path = useMemo(
    () => branchPath(branch.points, layout.centerX, layout.height),
    [branch.points, layout.centerX, layout.height],
  );

  const onScroll = useCallback(() => {
    const node = scroller.current;
    if (!node) return;
    const next = Math.max(0, world.current.layout.scrollDistance - node.scrollTop);
    climbRef.current = next;
    setClimb(next);
  }, []);

  // Keyboard users: focusing a leaf climbs to it.
  const reveal = useCallback(
    (y: number) => {
      const node = scroller.current;
      if (!node) return;
      node.scrollTo({
        top: layout.scrollDistance - scrollToCenter(layout, size.height, y),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [layout, size.height, reducedMotion],
  );

  const ready = size.width > 0;

  // The game reads layout and growth through a ref, every frame, without re-rendering.
  const world = useRef({ layout, branch, grown, size });
  world.current = { layout, branch, grown, size };

  /** Top edges of the leaves that have grown in. The tiles are centred on their node. */
  const getPlatforms = useCallback((): Platform[] => {
    const { layout: l, branch: b, grown: g } = world.current;
    const platforms: Platform[] = [];
    b.nodes.forEach((node, index) => {
      const item = leafNodes.current[index];
      if (!item || g < node.y) return;
      const box = leafBox(l, node);
      platforms.push({
        index,
        left: box.left,
        right: box.right,
        y: node.y + item.offsetHeight / 2,
      });
    });
    return platforms;
  }, []);

  /** The visible world area, read straight from the scroller so it is never a frame stale. */
  const getView = useCallback((): GameView => {
    const { layout: l, size: sz } = world.current;
    const scrollTop = scroller.current?.scrollTop ?? l.scrollDistance;
    const bottomNow = viewBottom(l, sz.height, Math.max(0, l.scrollDistance - scrollTop));
    return { left: 0, right: sz.width, bottom: bottomNow, top: bottomNow + sz.height };
  }, []);

  // Each new tile the bear reaches scrolls the view to it.
  const onLand = useCallback(
    (platform: Platform) => {
      const { layout: l, size: sz } = world.current;
      scroller.current?.scrollTo({
        top: l.scrollDistance - scrollToPlatform(l, sz.height, platform.y),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion],
  );

  // Once the bear is carried off screen, the view returns to the first tile, where the next bear starts.
  const onGone = useCallback(() => {
    setGame("off");
    const first = getPlatforms().find((p) => p.index === 0);
    if (first) onLand(first);
  }, [getPlatforms, onLand]);

  const toggleGame = () => setGame((mode) => (mode === "on" ? "leaving" : "on"));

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
                <ol className="absolute inset-x-0 top-0">
                  {ready &&
                    oldestFirst.map((entry, i) => {
                      const node = branch.nodes[i];
                      if (!node) return null;
                      const { side, left } = leafBox(layout, node);
                      return (
                        <Leaf
                          key={entry.id}
                          ref={(item) => {
                            leafNodes.current[i] = item;
                          }}
                          entry={entry}
                          side={side}
                          stem={layout.stem}
                          shown={grown >= node.y}
                          copy={copy}
                          onFocus={() => reveal(node.y)}
                          style={{ left, top: -node.y, width: layout.leafWidth }}
                        />
                      );
                    })}
                </ol>
                {/* The bear plays in front of the tiles and behind the stalk. */}
                {ready && game !== "off" && (
                  <BearGame
                    input={input}
                    leaving={game === "leaving"}
                    reducedMotion={reducedMotion}
                    getPlatforms={getPlatforms}
                    getView={getView}
                    onLand={onLand}
                    onFall={() => setGame("leaving")}
                    onGone={onGone}
                  />
                )}
              </div>
              {/* The stalk: above the leaves and the bear, behind Earth. Same world transform as above. */}
              {ready && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ maskImage: earthMask, WebkitMaskImage: earthMask }}
                >
                  <div
                    className="absolute inset-x-0 top-0"
                    style={{ transform: `translateY(${size.height + bottom}px)` }}
                  >
                    {/* The branch: one green stroke, grown by revealing a fraction of its length. */}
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
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 md:p-6">
          {/* The title stays for screen readers (it names the dialog); the game switch takes its place on screen. */}
          <Dialog.Title className="sr-only">{copy.title}</Dialog.Title>
          <div className="pointer-events-auto">
            <GameSwitch label={copy.game.toggle} checked={game === "on"} onToggle={toggleGame} />
          </div>
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
            {game === "on" && (
              <p className="hidden rounded-button bg-surface-raised/85 px-3 py-2 text-sm md:block">
                {copy.game.hint}
              </p>
            )}
            <Dialog.Close render={<Button variant="secondary" size="sm" />}>
              {copy.close}
            </Dialog.Close>
          </div>
        </header>

        {game === "on" && <GameControls input={input} copy={copy.game} />}
      </Dialog.Popup>
    </Dialog.Portal>
  );
}
