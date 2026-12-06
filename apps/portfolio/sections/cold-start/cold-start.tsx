"use client";

import { useEffect, useState } from "react";
import { bootTask, expectTask, isBooted, markLifted, track } from "../../lib/boot";
import { useBootSnapshot, usePrefersReducedMotion } from "../../lib/client-hooks";
import { BearSprite } from "../bear";

/** Gives up waiting after this long, so a stalled asset never locks the page. */
const TIMEOUT_MS = 20_000;
/** Time between loading lines. */
const MESSAGE_MS = 1800;
/** Holds the full bar briefly before fading. */
const HOLD_MS = 250;
/** Matches duration-slow. */
const FADE_MS = 600;
/** The bear swaps dance every 2.4 s: 3 twirls (800 ms) or 4 rope skips (600 ms), so it swaps on a loop boundary. */
const DANCE_MS = 2400;

export type ColdStartProps = {
  copy: { label: string; messages: string[] };
  /** Orbit textures that exist; the scene settles one task per URL. */
  textures: string[];
  ringFont: string | undefined;
};

type Phase = "loading" | "leaving" | "gone";

/** Registers every cold-start task in one pass, so the total is known before anything settles. */
function registerTasks({ textures, ringFont }: ColdStartProps) {
  for (const url of textures) expectTask(bootTask.texture(url));
  if (ringFont) expectTask(bootTask.ringFont);
  expectTask(bootTask.sceneFrame);

  track(document.fonts.ready, "fonts");
  // The hero's <img>s are the files the browser already picked from each srcset: no second download.
  document.querySelectorAll<HTMLImageElement>("[data-boot-images] img").forEach((img, i) => {
    track(img.decode(), `hero:${i}`);
  });
  track(import("../tools-orbit/scene"), "scene-code");
  track(import("../timeline/timeline-overlay"), "timeline-code");
}

/**
 * The cold-start screen. Rendered by the server in its loading state, so it
 * covers the first paint; it lifts once every texture, the 3D scene's first
 * frame, the fonts, the hero images and the lazy code are ready.
 */
export function ColdStart(props: ColdStartProps) {
  const { copy } = props;
  const progress = useBootSnapshot();
  const reducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("loading");
  const [message, setMessage] = useState(0);
  const [timedOut, setTimedOut] = useState(false);
  const [dance, setDance] = useState<"twirl" | "rope">("twirl");

  // Register once, on the first client mount. Props are fixed for the page's life.
  // biome-ignore lint/correctness/useExhaustiveDependencies: registration must happen exactly once.
  useEffect(() => {
    registerTasks(props);
    const timer = window.setTimeout(() => setTimedOut(true), TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Hide the rest of the page from keyboard, pointer and screen readers until it is ready,
  // and stop scrolling. The screen itself lives in #main, so its siblings are hidden, not #main.
  useEffect(() => {
    if (phase === "gone") return;
    const hidden = [...(document.getElementById("main")?.children ?? [])].filter(
      (node) => !node.hasAttribute("data-cold-start"),
    );
    const root = document.documentElement;
    for (const node of hidden) {
      node.setAttribute("inert", "");
      node.setAttribute("aria-busy", "true");
    }
    root.style.overflow = "hidden";
    return () => {
      for (const node of hidden) {
        node.removeAttribute("inert");
        node.removeAttribute("aria-busy");
      }
      root.style.overflow = "";
    };
  }, [phase]);

  const ready = isBooted(progress) || timedOut;

  useEffect(() => {
    if (!ready || phase !== "loading") return;
    const leave = window.setTimeout(() => setPhase("leaving"), HOLD_MS);
    return () => window.clearTimeout(leave);
  }, [ready, phase]);

  useEffect(() => {
    if (phase !== "leaving") return;
    markLifted(); // the hero starts typing its name as the screen fades
    const gone = window.setTimeout(() => setPhase("gone"), reducedMotion ? 0 : FADE_MS);
    return () => window.clearTimeout(gone);
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (phase !== "loading" || copy.messages.length < 2) return;
    const timer = window.setInterval(
      () => setMessage((i) => (i + 1) % copy.messages.length),
      MESSAGE_MS,
    );
    return () => window.clearInterval(timer);
  }, [phase, copy.messages.length]);

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = window.setInterval(
      () => setDance((d) => (d === "twirl" ? "rope" : "twirl")),
      DANCE_MS,
    );
    return () => window.clearInterval(timer);
  }, [phase]);

  if (phase === "gone") return null;

  const percent = progress.total === 0 ? 0 : Math.round((progress.done / progress.total) * 100);
  const shown = ready ? 100 : percent;

  return (
    <div
      data-cold-start
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-bg px-6 font-display text-text motion-safe:transition-opacity motion-safe:duration-slow ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Without JavaScript nothing would lift the screen, so it is never shown. */}
      <noscript
        // biome-ignore lint/security/noDangerouslySetInnerHtml: a static style rule; React does not render <noscript> children on the client.
        dangerouslySetInnerHTML={{ __html: "<style>[data-cold-start]{display:none}</style>" }}
      />
      <BearSprite animation={dance} scale={3} />
      <p role="status" aria-live="polite" className="min-h-[1.5em] text-center text-lg md:text-xl">
        {copy.messages[message]}
      </p>
      <div
        role="progressbar"
        aria-label={copy.label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={shown}
        className="h-3 w-full max-w-sm overflow-hidden rounded-button bg-surface shadow-emboss-pressed"
      >
        <div
          className="h-full origin-left bg-accent motion-safe:transition-transform motion-safe:duration-base"
          style={{ transform: `scaleX(${shown / 100})` }}
        />
      </div>
      <p aria-hidden className="text-sm text-muted tabular-nums">
        {shown}%
      </p>
    </div>
  );
}
