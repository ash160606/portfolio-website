"use client";

import { Button } from "@portfolio/ui/button";
import { Dialog } from "@portfolio/ui/dialog";
import type { OrbitCopy } from "./orbit-client";
import type { OrbitGroup } from "./types";

/** A focused group's title, as a button that opens a card listing the group's tools. */
export function ToolList({
  group,
  copy,
  open,
  onOpenChange,
}: {
  group: OrbitGroup;
  copy: OrbitCopy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger
        render={
          <Button
            variant="secondary"
            className="bg-surface-raised/80 font-display text-lg text-text backdrop-blur-sm"
          />
        }
      >
        {group.title}
        <span className="sr-only"> {copy.details}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="z-50" />
        <Dialog.Popup className="z-50 flex flex-col gap-4 sm:w-[min(26rem,calc(100vw-2rem))]">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title>{group.title}</Dialog.Title>
            <Dialog.Close render={<Button variant="secondary" size="sm" />}>
              {copy.close}
            </Dialog.Close>
          </div>
          <ul className="flex flex-col font-ui text-md">
            {group.tools.map((tool) => (
              <li key={tool} className="py-2">
                {tool}
              </li>
            ))}
          </ul>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
