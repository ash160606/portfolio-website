"use client";

import type { TimelineEntry } from "@portfolio/content";
import { Button } from "@portfolio/ui/button";
import { Dialog } from "@portfolio/ui/dialog";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { play, useGameMusic } from "../../lib/audio";
import { SoundToggleButton } from "../sound-toggle/sound-toggle";
import { domeProfile } from "../tools-orbit/camera";
import { EARTH_RADIUS, FOV } from "../tools-orbit/constants";
import { BearGame } from "./bear-game";
import { arcLengthAt, buildBranch } from "./branch";
import { BranchLayer } from "./branch-layer";
import type { Input } from "./game";
import { GameControls, type GameControlsCopy } from "./game-controls";
import { GameSwitch } from "./game-switch";
import {
  type ClimbLayout,
  climbLayout,
  leafBox,
  SWAY_NOISE,
  scrollToCenter,
  viewBottom,
} from "./layout";
import { Leaf, type LeafCopy } from "./leaf";
import { useBranchGrowth } from "./use-branch-growth";
import { useGameWorld } from "./use-game-world";

export type TimelineCopy = LeafCopy & {
  title: string;
  close: string;
  /** Accessible name of the sound toggle in the header. */
  sound: string;
  game: GameControlsCopy & { toggle: string; hint: string };
};

/** off: no bear. on: playing. leaving: the bear is being carried off the top of the screen. */
type GameMode = "off" | "on" | "leaving";

const BRANCH_SEED = 2024;

/** Moves the world layers so world y maps to screen y = height − (y − bottom). */
function worldTransform(layout: ClimbLayout, viewportHeight: number, climb: number) {
  return `translateY(${viewportHeight + viewBottom(layout, viewportHeight, climb)}px)`;
}

/** The Earth canvas's box in viewport px. */
type DomeBox = { left: number; top: number; width: number; height: number };

/**
 * The fullscreen climb, inside the Dialog.Root owned by OrbitClient, with the
 * Earth dome held still behind it (`domeBox`). The branch grows on open and
 * collapses on close (`collapsing`, then `onCollapsed`). Scrolling up climbs:
 * the page starts at the bottom, so climb = scrollDistance − scrollTop.
 */
export default function TimelineOverlay({
  entries,
  copy,
  reducedMotion,
  domeBox,
  collapsing = false,
  onCollapsed,
}: {
  /** Newest first, as content exports it. */
  entries: TimelineEntry[];
  copy: TimelineCopy;
  reducedMotion: boolean;
  /** Defaults to the full viewport. */
  domeBox?: DomeBox | null;
  collapsing?: boolean;
  onCollapsed?: () => void;
}) {
  const oldestFirst = useMemo(() => [...entries].reverse(), [entries]);
  // State, not a plain ref: Base UI mounts the popup's children after the first commit.
  const [scrollNode, setScrollNode] = useState<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  scroller.current = scrollNode;
  const [size, setSize] = useState({ width: 0, height: 0 });
  /** How far the view has climbed, px. A ref: scrolling moves the layers directly, without a render. */
  const climbRef = useRef(0);
  const worldLayer = useRef<HTMLDivElement>(null);
  const branchWorldLayer = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<GameMode>("off");
  useGameMusic(game);
  const input = useRef<Input>({ left: false, right: false, jump: false });

  const growth = useBranchGrowth({ collapsing, reducedMotion, scroller, climbRef, onCollapsed });

  useLayoutEffect(() => {
    const node = scrollNode;
    if (!node) return;
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scrollNode]);

  useEffect(() => play("grass"), []);

  useEffect(() => {
    if (collapsing) setGame("off");
  }, [collapsing]);

  // The branch roots where Earth actually is: its equator on the canvas's bottom edge.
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
  // Hides the stalk inside the dome's half-ellipse; it shows everywhere else, including below the horizon.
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
  const grown = layout.height * growth;
  const grownArc = branch.length > 0 ? arcLengthAt(branch, grown) / branch.length : 0;

  const geometry = useRef({ layout, branch, viewportHeight: size.height });
  geometry.current = { layout, branch, viewportHeight: size.height };

  const applyClimb = useCallback((climb: number) => {
    climbRef.current = climb;
    const { layout: current, viewportHeight } = geometry.current;
    const transform = worldTransform(current, viewportHeight, climb);
    if (worldLayer.current) worldLayer.current.style.transform = transform;
    if (branchWorldLayer.current) branchWorldLayer.current.style.transform = transform;
  }, []);

  // Keep the scroll position on the same spot of the branch when the layout changes (and at the base on open).
  useLayoutEffect(() => {
    if (scrollNode && size.height > 0) {
      scrollNode.scrollTop = layout.scrollDistance - climbRef.current;
      applyClimb(climbRef.current);
    }
  }, [scrollNode, size.height, layout, applyClimb]);

  const onScroll = useCallback(() => {
    const node = scroller.current;
    if (!node) return;
    applyClimb(Math.max(0, geometry.current.layout.scrollDistance - node.scrollTop));
  }, [applyClimb]);

  // Keyboard users: focusing a leaf climbs to it.
  const onFocusLeaf = useCallback(
    (index: number) => {
      const { layout: current, branch: currentBranch, viewportHeight } = geometry.current;
      const node = currentBranch.nodes[index];
      if (!node) return;
      scroller.current?.scrollTo({
        top: current.scrollDistance - scrollToCenter(current, viewportHeight, node.y),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion],
  );

  const { registerLeaf, getPlatforms, getView, scrollToTile, followBear, scrollToFirstTile } =
    useGameWorld(
      { layout, branch, grown, viewportHeight: size.height, viewportWidth: size.width },
      scroller,
      reducedMotion,
      onScroll,
    );

  const onGone = useCallback(() => {
    setGame("off");
    scrollToFirstTile();
  }, [scrollToFirstTile]);
  const onFall = useCallback(() => setGame("leaving"), []);

  // From anywhere up the tree, starting returns the view to the lowest tile, where the bear spawns.
  // Ignored while the last bear is still being carried off.
  const toggleGame = () => {
    if (game === "leaving") return;
    if (game === "on") return setGame("leaving");
    scrollToFirstTile();
    setGame("on");
  };

  const ready = size.width > 0;
  const transform = worldTransform(layout, size.height, climbRef.current);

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
              <div ref={worldLayer} className="absolute inset-x-0 top-0" style={{ transform }}>
                <ol className="absolute inset-x-0 top-0">
                  {ready &&
                    oldestFirst.map((entry, i) => {
                      const node = branch.nodes[i];
                      if (!node) return null;
                      return (
                        <Leaf
                          key={entry.id}
                          index={i}
                          entry={entry}
                          left={leafBox(layout, node).left}
                          top={-node.y}
                          width={layout.leafWidth}
                          shown={grown >= node.y}
                          copy={copy}
                          onFocusLeaf={onFocusLeaf}
                          registerLeaf={registerLeaf}
                        />
                      );
                    })}
                </ol>
                {/* In front of the tiles, behind the stalk. */}
                {ready && game !== "off" && (
                  <BearGame
                    input={input}
                    leaving={game === "leaving"}
                    reducedMotion={reducedMotion}
                    getPlatforms={getPlatforms}
                    getView={getView}
                    onLand={scrollToTile}
                    onFollow={followBear}
                    onFall={onFall}
                    onGone={onGone}
                  />
                )}
              </div>
              {ready && (
                <BranchLayer
                  layout={layout}
                  branch={branch}
                  width={size.width}
                  grownArc={grownArc}
                  mask={earthMask}
                  worldRef={branchWorldLayer}
                  transform={transform}
                />
              )}
            </div>
          </div>
        </div>

        <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 md:p-6">
          {/* Names the dialog for screen readers; the game switch takes its place on screen. */}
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
            <SoundToggleButton label={copy.sound} placement="inline" />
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
