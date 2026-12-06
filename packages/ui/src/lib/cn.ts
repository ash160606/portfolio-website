import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's default scale names. Teach it the
 * token names from @portfolio/tokens so that, for example, a caller's
 * `text-lg` replaces a default `text-base` instead of both being kept.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "bg",
        "surface",
        "surface-raised",
        "text",
        "muted",
        "primary",
        "primary-hover",
        "primary-active",
        "primary-deep",
        "accent",
        "accent-soft",
        "accent-text",
        "on-image",
      ],
      radius: ["sm", "button", "card", "full"],
      font: ["display", "ui", "prose"],
      text: ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl", "hero"],
      ease: ["out"],
      shadow: ["emboss", "emboss-soft", "emboss-pressed"],
    },
    classGroups: {
      duration: [{ duration: ["fast", "base", "slow"] }],
    },
  },
});

/** Joins class names and resolves Tailwind conflicts; later classes win. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Base UI accepts `className` as a string or as a function of component
 * state. Merges defaults with either form, so the caller's classes win.
 */
export function mergeClassName<State>(
  defaults: string,
  className: string | ((state: State) => string | undefined) | undefined,
): string | ((state: State) => string) {
  if (typeof className === "function") {
    return (state: State) => cn(defaults, className(state));
  }
  return cn(defaults, className);
}
