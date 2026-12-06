"use client";

import type { TimelineEntry } from "@portfolio/content";
import { Button } from "@portfolio/ui/button";
import { Dialog } from "@portfolio/ui/dialog";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useInView, usePrefersReducedMotion } from "../../lib/client-hooks";
import type { TimelineCopy } from "../timeline/timeline-overlay";
import { type Focus, type OrbitAssets, type OrbitGroup, sameFocus } from "./types";
import { useScrollFloor } from "./use-scroll-floor";

const Scene = dynamic(() => import("./scene"), { ssr: false });
// The climb (2D pipe + leaves) only loads when the timeline first opens.
const TimelineOverlay = dynamic(() => import("../timeline/timeline-overlay"), { ssr: false });

/** The stage's box in viewport px, captured when the climb opens. */
type Frame = { top: number; left: number; width: number; height: number };

export type OrbitCopy = { hint: string; back: string; earth: string };

export type OrbitTimeline = {
  entries: TimelineEntry[];
  copy: TimelineCopy & { open: string };
};

export function OrbitClient({
  groups,
  copy,
  assets,
  timeline,
}: {
  groups: OrbitGroup[];
  copy: OrbitCopy;
  assets: OrbitAssets;
  timeline: OrbitTimeline;
}) {
  const [focus, setFocus] = useState<Focus>(null);
  const [climbing, setClimbing] = useState(false);
  const [frame, setFrame] = useState<Frame | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage);
  // While zoomed on Earth or a moon, the page cannot scroll past the bottom of the scene.
  useScrollFloor(stage, focus !== null && !climbing);

  const select = useCallback((next: Focus) => {
    setFocus((current) => (sameFocus(current, next) ? current : next));
  }, []);

  // Pin the canvas to the stage's current box, so its size (and the camera pose) never changes.
  const measureFrame = useCallback(() => {
    const node = stage.current;
    if (!node) return;
    const { top, left, width, height } = node.getBoundingClientRect();
    setFrame({ top, left, width, height });
  }, []);

  const setTimelineOpen = useCallback(
    (open: boolean) => {
      if (open) measureFrame();
      setClimbing(open);
    },
    [measureFrame],
  );

  useEffect(() => {
    if (!climbing) return;
    window.addEventListener("resize", measureFrame);
    return () => window.removeEventListener("resize", measureFrame);
  }, [climbing, measureFrame]);

  const pinned = climbing && frame !== null;

  useEffect(() => {
    // While climbing, Escape belongs to the dialog (it closes the timeline, not the dome shot).
    if (focus === null || climbing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocus(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, climbing]);

  const focusedGroup =
    focus?.kind === "moon" ? groups.find((g) => g.slug === focus.slug) : undefined;

  const announcement =
    focus === null
      ? ""
      : focus.kind === "earth"
        ? copy.earth
        : focusedGroup
          ? `${focusedGroup.title}: ${focusedGroup.tools.join(", ")}`
          : "";

  return (
    // The outer box keeps the section's height while the stage covers the screen for the climb.
    <div ref={stage} className="relative aspect-[2/3] w-full sm:aspect-video">
      <div className={climbing ? "fixed inset-0 z-40 bg-bg" : "absolute inset-0"}>
        {/* While climbing, the dome stays in the exact box it had on the page: Earth does not move. */}
        <div
          className={
            pinned
              ? "fixed overflow-hidden rounded-card"
              : "absolute inset-0 overflow-hidden rounded-card"
          }
          style={pinned ? frame : undefined}
        >
          {/* Same box as the canvas, so nothing shifts when three.js arrives. The canvas paints over it. */}
          {assets.fallback && (
            // biome-ignore lint/performance/noImgElement: a decorative still behind the canvas; next/image adds nothing here.
            <img
              src={assets.fallback}
              alt=""
              decoding="async"
              className="absolute inset-0 size-full object-cover"
            />
          )}
          <Scene
            assets={assets}
            groups={groups}
            focus={focus}
            onSelect={select}
            reducedMotion={reducedMotion}
            active={inView}
          />
        </div>

        {!climbing && (
          <>
            {/* Keyboard and screen reader route to the same focus states. Hidden until focused. */}
            <ul className="absolute top-4 left-4 flex flex-col gap-2">
              <li>
                <Button
                  size="sm"
                  className="sr-only focus-visible:not-sr-only"
                  aria-pressed={focus?.kind === "earth"}
                  onClick={() => select({ kind: "earth" })}
                >
                  {copy.earth}
                </Button>
              </li>
              {groups.map((group) => (
                <li key={group.slug}>
                  <Button
                    size="sm"
                    className="sr-only focus-visible:not-sr-only"
                    aria-pressed={focus?.kind === "moon" && focus.slug === group.slug}
                    onClick={() => select({ kind: "moon", slug: group.slug })}
                  >
                    {group.title}
                  </Button>
                </li>
              ))}
            </ul>

            {focus !== null && (
              <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setFocus(null)}>
                  {copy.back}
                </Button>
              </div>
            )}

            {focusedGroup && (
              <h3 className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-button bg-surface-raised/80 px-4 py-2 font-display text-lg text-text">
                {focusedGroup.title}
              </h3>
            )}

            {focus === null && (
              <p className="pointer-events-none absolute bottom-6 left-1/2 w-max max-w-[90%] -translate-x-1/2 text-center text-sm text-text">
                {copy.hint}
              </p>
            )}
          </>
        )}

        <Dialog.Root open={climbing} onOpenChange={setTimelineOpen}>
          {/* Stays mounted while climbing so focus returns to it when the dialog closes. */}
          {focus?.kind === "earth" && (
            <div
              className={`absolute bottom-8 left-1/2 -translate-x-1/2 ${climbing ? "opacity-0" : ""}`}
            >
              <Dialog.Trigger render={<Button />}>{timeline.copy.open}</Dialog.Trigger>
            </div>
          )}
          {climbing && (
            <TimelineOverlay
              entries={timeline.entries}
              copy={timeline.copy}
              reducedMotion={reducedMotion}
              domeBox={frame}
            />
          )}
        </Dialog.Root>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
