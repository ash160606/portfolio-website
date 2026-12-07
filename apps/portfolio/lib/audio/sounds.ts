/** Every sound, with its mix level and replay throttle. Paths live in assets.ts. */

/** Short one-shot effects. */
export const effects = ["hover", "click", "planetClick", "gameJump", "woosh", "grass"] as const;

/** Music: the game track and the game-over stinger. */
export const tracks = ["game", "gameOver"] as const;

export type Effect = (typeof effects)[number];
export type Track = (typeof tracks)[number];
export type SoundName = Effect | Track;
/** The tracks `setTrack` can switch between. */
export type MusicTrack = "game";

/** Sound name to public URL, for the files that exist. */
export type SoundSources = Partial<Record<SoundName, string>>;

/** Minimum gap between two plays of the same sound, ms. Unlisted sounds are never throttled. */
export const throttleMs: Partial<Record<SoundName, number>> = {
  hover: 80,
  // Dev strict mode mounts effects twice; one rustle per open.
  grass: 500,
};

/** Mix level per sound, 0–1. */
export const volumes: Record<SoundName, number> = {
  hover: 0.3,
  click: 0.5,
  planetClick: 0.5,
  gameJump: 0.45,
  woosh: 0.5,
  grass: 0.5,
  game: 0.4,
  gameOver: 0.6,
};

/** Crossfade length between music tracks, ms. */
export const FADE_MS = 1200;
/** How fast a track ducks under (and comes back from) the stinger, ms. */
export const DUCK_MS = 250;
/** Track volume while the stinger plays, as a fraction of its mix level. */
export const DUCK_LEVEL = 0.2;
/** Volume tween resolution, ms. */
export const FADE_STEP_MS = 50;
/** Overlapping copies per effect, so fast repeats (hovers, clicks) do not cut each other off. */
export const POOL_SIZE = 4;
/** localStorage key for the mute choice. */
export const MUTED_KEY = "pf-sound-muted";
