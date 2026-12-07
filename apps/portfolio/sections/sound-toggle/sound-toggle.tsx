"use client";

import { useEffect } from "react";
import {
  claimDialogToggle,
  initAudio,
  type SoundSources,
  toggleMuted,
  useAudioSnapshot,
  useControlHoverSound,
} from "../../lib/audio";

const placements = {
  /** Bottom-right of the page, on every section. */
  fixed: "fixed right-4 bottom-4 z-40 md:right-6 md:bottom-6",
  /** In a dialog's own header (modal dialogs make the page behind them inert). */
  inline: "",
} as const;

/**
 * The sound on/off button: a real <button aria-pressed> (pressed = sound on),
 * 44px square, in the clay emboss style. Muted, it sinks in and the speaker
 * waves swap for a cross; both are styled from aria-pressed, not React state.
 *
 * `fixed` is the page-wide one and starts the audio engine with the files
 * that exist. It steps aside while an `inline` toggle is mounted inside a
 * modal dialog, where the fixed one would be inert and could cover the game's
 * touch controls.
 */
export function SoundToggleButton({
  label,
  placement,
  sources,
}: {
  label: string;
  placement: keyof typeof placements;
  /** Only the fixed toggle passes these (from the server, where files can be checked). */
  sources?: SoundSources;
}) {
  const { muted, dialogToggles } = useAudioSnapshot();

  useEffect(() => {
    if (sources) initAudio(sources);
  }, [sources]);
  // The page-wide toggle also owns the hover sound for every button and link.
  useControlHoverSound(placement === "fixed");

  useEffect(() => {
    if (placement === "inline") return claimDialogToggle();
  }, [placement]);

  if (placement === "fixed" && dialogToggles > 0) return null;

  return (
    <button
      type="button"
      aria-pressed={!muted}
      aria-label={label}
      onClick={toggleMuted}
      className={`group grid size-11 shrink-0 place-items-center rounded-button bg-surface-raised/85 text-text shadow-emboss-soft transition-shadow duration-fast focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[pressed=false]:shadow-emboss-pressed motion-reduce:transition-none ${placements[placement]}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
        <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
        <g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="group-aria-[pressed=false]:hidden"
        >
          <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5" />
          <path d="M18 7a7 7 0 0 1 0 10" />
        </g>
        <path
          d="M16 9.5l5 5M21 9.5l-5 5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="hidden group-aria-[pressed=false]:block"
        />
      </svg>
    </button>
  );
}
