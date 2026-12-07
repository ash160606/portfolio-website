/**
 * The bear sprite sheets (public/bear-sprites), read from their own atlas
 * JSON, which is the source of truth for frame rects, timings and anchors.
 * See docs/bear-sprites.md. Scale by whole numbers only.
 *
 * Two sheets: the main one (48×48 frames, anchor at the feet) and the held
 * one (64×64 frames, anchor at the grab point on the back of the waist).
 */
import held from "../public/bear-sprites/bear_held_sheet.json";
import main from "../public/bear-sprites/bear_sheet.json";

export const SHEET_CSS = "/bear-sprites/bear.css";
/** Main sheet frame size, source px. */
export const FRAME = 48;
/** Collision box from docs/bear-sprites.md: about 24×36 of the 48×48 frame, feet at the bottom. */
export const HITBOX = { w: 24, h: 36 };

type Atlas = {
  frames: Record<
    string,
    {
      frame: { x: number; y: number; w: number; h: number };
      anchor: { x: number; y: number };
      duration?: number;
    }
  >;
  animations: Record<string, string[]>;
  meta: { image: string; size: { w: number; h: number } };
};

const sheets = { main: main as Atlas, held: held as Atlas };
type SheetName = keyof typeof sheets;

export type BearAnimation = keyof typeof main.animations | keyof typeof held.animations;
export type FrameId = keyof typeof main.frames | keyof typeof held.frames;

/** One frame, with everything needed to draw it: its sheet, rect, anchor (source px) and duration. */
export type Frame = {
  id: FrameId;
  url: string;
  sheet: { w: number; h: number };
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
  duration: number;
};

function sheetOf(id: string): SheetName {
  return id in sheets.held.frames ? "held" : "main";
}

export function frame(id: FrameId): Frame {
  const atlas = sheets[sheetOf(id)];
  const entry = atlas.frames[id];
  if (!entry) throw new Error(`bear: unknown frame ${id}`);
  const { x, y, w, h } = entry.frame;
  return {
    id,
    url: `/bear-sprites/${atlas.meta.image}`,
    sheet: atlas.meta.size,
    x,
    y,
    w,
    h,
    anchorX: entry.anchor.x * w,
    anchorY: entry.anchor.y * h,
    duration: entry.duration ?? 0,
  };
}

/** The frames of one animation, in order, with their own durations (ms). */
export function animation(name: BearAnimation): Frame[] {
  const atlas = name in sheets.held.animations ? sheets.held : sheets.main;
  return (atlas.animations[name] ?? []).map((id) => frame(id as FrameId));
}

/** The frame showing at `ms` into a looping animation. */
export function frameAt(frames: readonly Frame[], ms: number): Frame | undefined {
  const total = frames.reduce((sum, f) => sum + f.duration, 0);
  if (total <= 0) return frames[0];
  let t = ms % total;
  for (const f of frames) {
    if (t < f.duration) return f;
    t -= f.duration;
  }
  return frames.at(-1);
}
