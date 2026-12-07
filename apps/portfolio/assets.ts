/**
 * Every binary asset path, relative to apps/portfolio/public. A missing file is
 * skipped quietly (see lib/public-asset.ts): no image, a plain 3D material, no sound.
 */

import type { SoundName } from "./lib/audio/sounds";

/** Must match the tool group slugs in @portfolio/content (data/tools.ts). */
export type ToolGroupSlug = "fullstack" | "data" | "tools";

export const assets = {
  hero: {
    // Desktop 21:9, mobile 4:5. WebP.
    bg: {
      desktop: "/hero/hero-bg.webp",
      mobile: "/hero/hero-bg-mobile.webp",
      width: { desktop: 2560, mobile: 1080 },
      height: { desktop: 1097, mobile: 1350 },
    },
    // Transparent cutout with the same crop and size as the matching background.
    fg: {
      desktop: "/hero/hero-fg.webp",
      mobile: "/hero/hero-fg-mobile.webp",
    },
  },
  orbit: {
    // Equirectangular 2:1, WebP or KTX2, 512 KB or less each (`just guards` checks).
    earth: "/textures/earth-color-2k.webp",
    moons: {
      fullstack: "/textures/moon-color-2k.webp",
      data: "/textures/mars-color-2k.webp",
      tools: "/textures/brown-color-2k.webp",
    } satisfies Record<ToolGroupSlug, string>,
    // TODO(aadit): a 16:9 WebP still of the orbit scene, shown while three.js loads.
    fallback: "/orbit/orbit-fallback.webp",
    // The 3D text rings cannot use the web font. Subset to Latin.
    ringFont: "/fonts/bitcount-grid-double.ttf",
  },
  // One MP3 per name in lib/audio/sounds.ts. See docs/audio.md.
  audio: {
    game: "/audio/game-bg.mp3",
    gameOver: "/audio/game-over.mp3",
    hover: "/audio/tile-hover.mp3",
    click: "/audio/tile-click.mp3",
    planetClick: "/audio/planet-click.mp3",
    gameJump: "/audio/game-jump.mp3",
    woosh: "/audio/woosh.mp3",
    grass: "/audio/grass.mp3",
  } satisfies Record<SoundName, string>,
} as const;
