import { cva, type VariantProps } from "class-variance-authority";

// Kept out of button.tsx (a "use client" module) so server components can call
// buttonVariants() directly, for example to style a plain <a>.
export const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2",
    "font-ui font-medium whitespace-nowrap",
    "transition-colors duration-fast ease-out",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  ],
  {
    variants: {
      variant: {
        // Same embossed clay as Tile; pressing sinks it.
        primary: [
          "rounded-button bg-primary text-text shadow-emboss",
          "hover:bg-primary-hover active:translate-y-px active:bg-primary-active active:shadow-emboss-pressed",
          "data-[disabled]:active:translate-y-0 data-[disabled]:active:shadow-emboss",
          "data-[disabled]:hover:bg-primary data-[disabled]:active:bg-primary",
        ],
        secondary: [
          "rounded-button border border-primary-active bg-surface text-text shadow-emboss-soft",
          "hover:border-primary-deep active:translate-y-px active:bg-primary/40 active:shadow-emboss-pressed",
          "data-[disabled]:hover:border-primary-active data-[disabled]:active:bg-surface",
        ],
        link: [
          "rounded-sm px-0 text-accent-text underline-offset-4",
          "hover:underline active:text-text",
          "data-[disabled]:hover:no-underline",
        ],
      },
      // Both sizes keep a 44px minimum touch target.
      size: {
        sm: "min-h-11 px-3 text-sm",
        md: "min-h-12 px-5 text-md",
      },
    },
    compoundVariants: [{ variant: "link", className: "px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
