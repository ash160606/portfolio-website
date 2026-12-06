"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "../lib/cn";
import { type TileVariantProps, tileVariants } from "./tile-variants";

export type TileProps = useRender.ComponentProps<"article"> & TileVariantProps;

/**
 * Embossed clay tile. Renders an <article> by default; pass `render` for a
 * different element, e.g. `render={<li />}` or `render={<a href="..." />}`.
 */
export function Tile({ render, tone, size, className, ...props }: TileProps) {
  return useRender({
    render,
    defaultTagName: "article",
    props: mergeProps<"article">({ className: cn(tileVariants({ tone, size }), className) }, props),
  });
}
