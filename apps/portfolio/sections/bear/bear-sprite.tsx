import type { CSSProperties } from "react";
import { SHEET_CSS } from "../../lib/bear";

/** Animations with a ready-made class in public/bear-sprites/bear.css. */
export type BearCssAnimation =
  | "run"
  | "jump"
  | "twirl"
  | "rope"
  | "hammer"
  | "held-right"
  | "held-left"
  | "idle-front"
  | "idle-left"
  | "idle-right";

/**
 * A looping bear sprite for DOM pages, driven by the sprite pack's own
 * bear.css (which also stops the animation under reduced motion). The
 * stylesheet is hoisted into <head> by React, so it is there on first paint.
 * `scale` must be a whole number: the art is pixel art.
 */
export function BearSprite({
  animation,
  scale = 3,
  label,
  className,
}: {
  animation: BearCssAnimation;
  scale?: number;
  /** Accessible name. Without one the sprite is decorative and hidden from screen readers. */
  label?: string;
  className?: string;
}) {
  const style = { "--bear-scale": Math.max(1, Math.round(scale)) } as CSSProperties;
  return (
    <>
      <link rel="stylesheet" href={SHEET_CSS} precedence="default" />
      <div
        className={`bear bear--${animation}${className ? ` ${className}` : ""}`}
        style={style}
        {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      />
    </>
  );
}
