"use client";

import { Tile } from "@portfolio/ui/tile";
import type { RefObject } from "react";
import type { Input } from "./game";

export type GameControlsCopy = { left: string; right: string; jump: string };

/** Chevron paths in a 24×24 box, pointing left, right and up. */
const chevrons: Record<keyof Input, string> = {
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  jump: "M5 15l7-7 7 7",
};

function HoldButton({
  control,
  label,
  input,
}: {
  control: keyof Input;
  label: string;
  input: RefObject<Input>;
}) {
  const set = (down: boolean) => {
    input.current[control] = down;
  };
  return (
    <Tile
      render={<button type="button" />}
      size="sm"
      aria-label={label}
      className="grid size-14 touch-none select-none place-items-center p-0 active:translate-y-px active:shadow-emboss-pressed"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none">
        <path
          d={chevrons[control]}
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Tile>
  );
}

/**
 * Touch controls for the timeline game, in the clay tile style. Mobile only:
 * larger screens use the keyboard. Hold to move; tap the up arrow to jump.
 */
export function GameControls({ input, copy }: { input: RefObject<Input>; copy: GameControlsCopy }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-4 md:hidden">
      <div className="pointer-events-auto flex gap-3">
        <HoldButton control="left" label={copy.left} input={input} />
        <HoldButton control="right" label={copy.right} input={input} />
      </div>
      <div className="pointer-events-auto">
        <HoldButton control="jump" label={copy.jump} input={input} />
      </div>
    </div>
  );
}
