import { cva, type VariantProps } from "class-variance-authority";

/**
 * The shared tile surface: raised clay with an embossed edge. Every tile on the
 * site (timeline leaves, project and tool cards) uses this. Kept out of the
 * "use client" module so server components can style plain elements with it.
 */
export const tileVariants = cva("relative rounded-card text-text shadow-emboss", {
  variants: {
    tone: {
      clay: "bg-primary",
      surface: "bg-surface",
    },
    size: {
      sm: "p-3",
      md: "p-5",
    },
  },
  defaultVariants: { tone: "clay", size: "md" },
});

export type TileVariantProps = VariantProps<typeof tileVariants>;
