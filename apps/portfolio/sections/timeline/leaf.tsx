"use client";

import { formatRange, type TimelineEntry } from "@portfolio/content";
import { Collapsible } from "@portfolio/ui/collapsible";
import { Tile } from "@portfolio/ui/tile";
import { memo } from "react";
import { play } from "../../lib/audio";

export type LeafCopy = { more: string; kinds: Record<TimelineEntry["kind"], string> };

/**
 * One timeline entry: a clay Tile beside its bend in the branch (its stem is
 * drawn by BranchLayer). `shown` flips once the growing tip passes the node.
 * Memoised: scrolling the climb does not re-render the leaves.
 */
export const Leaf = memo(function Leaf({
  index,
  entry,
  left,
  top,
  width,
  shown,
  copy,
  onFocusLeaf,
  registerLeaf,
}: {
  index: number;
  entry: TimelineEntry;
  left: number;
  top: number;
  width: number;
  shown: boolean;
  copy: LeafCopy;
  onFocusLeaf: (index: number) => void;
  /** Lets the game measure each tile's top edge. */
  registerLeaf: (index: number, node: HTMLLIElement | null) => void;
}) {
  return (
    <li
      ref={(node) => registerLeaf(index, node)}
      data-hover-silent
      className="absolute -translate-y-1/2"
      style={{ left, top, width }}
      onFocusCapture={() => onFocusLeaf(index)}
    >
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
            <Collapsible.Trigger className="text-text" onClick={() => play("click")}>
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
});
