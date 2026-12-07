"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { type AudioSnapshot, play, setTrack, snapshot, stinger, subscribe } from "./engine";

const serverAudio: AudioSnapshot = { muted: false, unlocked: false, dialogToggles: 0 };

/** Live audio state. The server always renders sound on, before any gesture. */
export function useAudioSnapshot(): AudioSnapshot {
  return useSyncExternalStore(subscribe, snapshot, () => serverAudio);
}

export function useMuted(): boolean {
  return useAudioSnapshot().muted;
}

/**
 * Music for the timeline game: the game track while playing, the stinger as
 * the bear is carried off, and silence again when it is gone or the timeline
 * closes.
 */
export function useGameMusic(mode: "off" | "on" | "leaving") {
  const previous = useRef(mode);
  useEffect(() => {
    const was = previous.current;
    previous.current = mode;
    if (mode === "on") setTrack("game");
    else if (mode === "leaving" && was === "on") stinger("gameOver");
    else if (mode === "off" && was !== "off") setTrack(null);
  }, [mode]);
  useEffect(() => () => setTrack(null), []);
}

/** Every interactive control on the page. */
const CONTROLS = 'button, a[href], [role="switch"], summary';

/**
 * The hover sound for every button and link on the page, from one delegated
 * listener (so packages/ui stays free of app audio). Mouse and pen only: a tap
 * already makes its own sound. Moving between a control's children does not
 * replay it. Anything inside `[data-hover-silent]` stays quiet.
 */
export function useControlHoverSound(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const control = event.target instanceof Element ? event.target.closest(CONTROLS) : null;
      if (!control || control.closest("[data-hover-silent]")) return;
      const from = event.relatedTarget;
      if (from instanceof Node && control.contains(from)) return;
      play("hover");
    };
    document.addEventListener("pointerover", onOver);
    return () => document.removeEventListener("pointerover", onOver);
  }, [enabled]);
}
