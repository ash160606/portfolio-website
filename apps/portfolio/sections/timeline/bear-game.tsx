"use client";

import { type RefObject, useEffect, useRef } from "react";
import { play } from "../../lib/audio";
import { animation, type Frame, frame, frameAt } from "../../lib/bear";
import {
  airFrame,
  type Bear,
  type Bounds,
  type Input,
  maxRise,
  type Platform,
  physicsFor,
  spawn,
  step,
} from "./game";

/** Whole-number pixel scale for the sprite (integer scaling only, see docs/bear-sprites.md). */
export const BEAR_SCALE = 2;
/**
 * When the bear is picked up, the drawing anchor moves from the feet to the
 * grab point on the back of the waist (held sheet). This is how far above the
 * feet that point sits on the standing bear, source px, so the swap does not jump.
 */
const GRAB_ABOVE_FEET = 18;
/** Rise-away motion: starting speed and acceleration, px/s and px/s². */
const RISE_SPEED = 160;
const RISE_ACCEL = 1400;
/** How long the crouch and landing frames show, ms. */
const CROUCH_MS = 70;
const LAND_MS = 110;

const run = animation("run");
const jump = animation("jump");
const heldRight = animation("held_right");
const heldLeft = animation("held_left");

export type GameView = Bounds & { bottom: number; top: number };

/** While falling, the view holds the bear this far above the bottom edge, px. */
const FOLLOW_MARGIN = 80;

/**
 * The bear in the timeline's world layer (world y up), updated every animation
 * frame through refs, so React never re-renders while playing. `leaving` carries
 * it off the top of the screen, then `onGone` fires.
 */
export function BearGame({
  input,
  leaving,
  reducedMotion,
  getPlatforms,
  getView,
  onLand,
  onFollow,
  onFall,
  onGone,
}: {
  input: RefObject<Input>;
  leaving: boolean;
  reducedMotion: boolean;
  /** Leaf tops that are shown, read every frame (tiles can resize). */
  getPlatforms: () => Platform[];
  /** The visible world area right now. */
  getView: () => GameView;
  onLand: (platform: Platform) => void;
  /** Keeps a falling bear in view: world y of its feet, and how far above the bottom edge to hold it. */
  onFollow: (y: number, margin: number) => void;
  onFall: () => void;
  onGone: () => void;
}) {
  const sprite = useRef<HTMLDivElement>(null);
  const leavingRef = useRef(leaving);
  leavingRef.current = leaving;
  // Callbacks change every render; the loop reads the latest through a ref.
  const latest = useRef({ getPlatforms, getView, onLand, onFollow, onFall, onGone });
  latest.current = { getPlatforms, getView, onLand, onFollow, onFall, onGone };

  useEffect(() => {
    if (leaving && reducedMotion) latest.current.onGone();
  }, [leaving, reducedMotion]);

  useEffect(() => {
    let bear: Bear | null = null;
    let riseSpeed = RISE_SPEED;
    let moved = false;
    let clock = 0;
    let jumpedAt = -1;
    let landedAt = -1;
    let fell = false;
    let gone = false;
    let last = performance.now();
    let frameId = 0;

    let wasLeaving = false;

    /** Draws `shown` with its anchor at the bear's position (feet, or grab point while held). */
    const draw = (shown: Frame, b: Bear, flip: boolean) => {
      const node = sprite.current;
      if (!node) return;
      const s = BEAR_SCALE;
      const style = node.style;
      style.visibility = "visible";
      style.width = `${shown.w * s}px`;
      style.height = `${shown.h * s}px`;
      style.backgroundImage = `url(${shown.url})`;
      style.backgroundSize = `${shown.sheet.w * s}px ${shown.sheet.h * s}px`;
      style.backgroundPosition = `${-shown.x * s}px ${-shown.y * s}px`;
      style.transform = `translate(${b.x - shown.anchorX * s}px, ${-b.y - shown.anchorY * s}px)${flip ? " scaleX(-1)" : ""}`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += dt * 1000;
      const { getPlatforms, getView, onLand, onFollow, onFall, onGone } = latest.current;
      const platforms = getPlatforms();
      const view = getView();

      if (!bear) {
        // Spawn on the lowest tile only once it is on screen (the view may still be
        // scrolling down to it), so the bear never starts out of view and "falls".
        const first = platforms.find((p) => p.index === 0);
        if (first && first.y >= view.bottom && first.y <= view.top) {
          bear = spawn(first);
          onLand(first);
        }
      } else if (leavingRef.current) {
        // Picked up: from here the position is the grab point, not the feet.
        if (!wasLeaving) {
          wasLeaving = true;
          bear = { ...bear, y: bear.y + GRAB_ABOVE_FEET * BEAR_SCALE };
        }
        // Carried off: rise faster and faster until the whole sprite is above the top edge.
        riseSpeed += RISE_ACCEL * dt;
        bear = { ...bear, y: bear.y + riseSpeed * dt };
        const held = heldRight[0];
        const below = held ? (held.h - held.anchorY) * BEAR_SCALE : 0;
        if (!gone && bear.y - below > view.top) {
          gone = true;
          onGone();
        }
      } else {
        const physics = physicsFor(maxRise(platforms), BEAR_SCALE);
        const keys = input.current;
        const result = step(bear, keys, dt, platforms, view, physics);
        if (result.bear.vy > 0 && bear.grounded !== null) {
          jumpedAt = clock;
          play("gameJump");
        }
        if (result.landed !== null) {
          landedAt = clock;
          if (result.landed !== bear.grounded) {
            const platform = platforms.find((p) => p.index === result.landed);
            if (platform) onLand(platform);
          }
        }
        if (keys.left || keys.right || keys.jump) moved = true;
        bear = result.bear;
        if (bear.grounded === null && bear.vy < 0 && bear.y < view.bottom + FOLLOW_MARGIN) {
          onFollow(bear.y, FOLLOW_MARGIN);
        }
        if (result.fell && !fell) {
          fell = true;
          onFall();
        }
      }

      if (bear) {
        let shown: Frame;
        let flip = false;
        if (leavingRef.current) {
          // Held sheet: pick the facing, never flip.
          shown = frameAt(bear.facing < 0 ? heldLeft : heldRight, clock) ?? frame("idle_front");
        } else if (!moved) {
          shown = frame("idle_front");
        } else if (bear.grounded === null) {
          const physics = physicsFor(maxRise(platforms), BEAR_SCALE);
          const index = clock - jumpedAt < CROUCH_MS ? 0 : airFrame(bear.vy, physics.jumpSpeed);
          shown = jump[index] ?? frame("idle_front");
          flip = bear.facing < 0;
        } else if (clock - landedAt < LAND_MS) {
          shown = jump[4] ?? frame("idle_front");
          flip = bear.facing < 0;
        } else if (bear.vx !== 0) {
          shown = frameAt(run, clock) ?? frame("idle_front");
          flip = bear.facing < 0;
        } else {
          shown = frame(bear.facing < 0 ? "idle_left" : "idle_right");
        }
        draw(shown, bear, flip);
      }

      if (!gone) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [input]);

  // Keyboard: A / D to move, W to jump. Ignored while being carried off.
  useEffect(() => {
    const keys: Record<string, keyof Input> = { KeyA: "left", KeyD: "right", KeyW: "jump" };
    const set = (event: KeyboardEvent, down: boolean) => {
      const key = keys[event.code];
      if (!key || event.altKey || event.ctrlKey || event.metaKey) return;
      input.current[key] = down && !leavingRef.current;
    };
    const onDown = (event: KeyboardEvent) => set(event, true);
    const onUp = (event: KeyboardEvent) => set(event, false);
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      input.current.left = false;
      input.current.right = false;
      input.current.jump = false;
    };
  }, [input]);

  return (
    <div
      ref={sprite}
      data-bear
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 [image-rendering:pixelated]"
      style={{
        visibility: "hidden",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}
