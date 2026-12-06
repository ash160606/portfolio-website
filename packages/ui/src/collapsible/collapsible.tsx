"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import type { ComponentProps } from "react";
import { mergeClassName } from "../lib/cn";

export const Root = BaseCollapsible.Root;

/** A text-style toggle. The chevron turns with the open state via data-[panel-open]. */
export function Trigger({ className, ...props }: ComponentProps<typeof BaseCollapsible.Trigger>) {
  return (
    <BaseCollapsible.Trigger
      className={mergeClassName(
        [
          "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm text-sm text-accent-text",
          "underline-offset-4 hover:underline",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          "[&_svg]:transition-transform [&_svg]:duration-fast data-[panel-open]:[&_svg]:rotate-180",
        ].join(" "),
        className,
      )}
      {...props}
    />
  );
}

/** Animates its height between 0 and the content's measured height. */
export function Panel({ className, ...props }: ComponentProps<typeof BaseCollapsible.Panel>) {
  return (
    <BaseCollapsible.Panel
      className={mergeClassName(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-base ease-out data-[ending-style]:h-0 data-[starting-style]:h-0",
        className,
      )}
      {...props}
    />
  );
}
