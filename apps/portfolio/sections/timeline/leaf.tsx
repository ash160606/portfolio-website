"use client";

import { formatRange, type TimelineEntry } from "@portfolio/content";
import { Collapsible } from "@portfolio/ui/collapsible";
import { Tile } from "@portfolio/ui/tile";
import type { CSSProperties, Ref } from "react";

export type LeafCopy = { more: string; kinds: Record<TimelineEntry["kind"], string> };

/**
 * One timeline entry: an embossed clay Tile on a short olive stem, placed beside
 * its bend in the branch. `shown` flips once the growing tip passes the node;
 * the fade and scale are CSS transitions (off under reduced motion).
 */
export function Leaf({
  ref,
  entry,
  side,
  style,
  shown,
  stem,
  copy,
  onFocus,
}: {
  /** The list item, measured by the game for each tile's top edge. */
  ref?: Ref<HTMLLIElement>;
  entry: TimelineEntry;
  side: "left" | "right";
  style: CSSProperties;
  shown: boolean;
  /** Stem length, px. */
  stem: number;
  copy: LeafCopy;
  onFocus: () => void;
}) {
  return (
    <li ref={ref} className="absolute -translate-y-1/2" style={style} onFocusCapture={onFocus}>
      <span
        aria-hidden
        className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-accent"
        style={side === "right" ? { right: "100%", width: stem } : { left: "100%", width: stem }}
      />
      <Tile
        data-shown={shown}
        aria-labelledby={`leaf-${entry.id}`}
        className="flex flex-col gap-1 transition-[opacity,scale] duration-slow ease-out data-[shown=false]:scale-90 data-[shown=false]:opacity-0"
      >
        <p className="flex items-center justify-between gap-3 text-xs">
          <span className="rounded-full bg-surface-raised px-2 py-0.5">
            {copy.kinds[entry.kind]}
          </span>
          <span>{formatRange(entry.start, entry.end)}</span>
        </p>
        <h3 id={`leaf-${entry.id}`} className="font-display text-lg leading-tight">
          {entry.title}
        </h3>
        <p className="text-sm">{entry.org}</p>
        <p className="font-prose text-md">{entry.summary}</p>
        {entry.detail && (
          <Collapsible.Root>
            {/* Olive text is under 4.5:1 on clay, so the trigger uses body text here. */}
            <Collapsible.Trigger className="text-text">
              {copy.more}
              <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="none">
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Collapsible.Trigger>
            <Collapsible.Panel>
              <p className="pb-1 font-prose text-md">{entry.detail}</p>
            </Collapsible.Panel>
          </Collapsible.Root>
        )}
      </Tile>
    </li>
  );
}
