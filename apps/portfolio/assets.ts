/**
 * Every binary asset the site needs from Aadit, in one place.
 *
 * Each path below is a placeholder until the file exists under
 * apps/portfolio/public/. Until then the site degrades quietly: images render
 * nothing over a token-coloured backdrop, and 3D meshes fall back to plain
 * materials.
 */

/** Must match the tool group slugs in @portfolio/content (data/tools.ts). */
export type ToolGroupSlug = "fullstack" | "data" | "tools";

export const assets = {
  hero: {
    // TODO(aadit): hero background. Desktop 21:9 (about 2560×1097), mobile 4:5 (about 1080×1350). WebP.
    bg: {
      desktop: "/hero/hero-bg.webp",
      mobile: "/hero/hero-bg-mobile.webp",
      width: { desktop: 2560, mobile: 1080 },
      height: { desktop: 1097, mobile: 1350 },
    },
    // TODO(aadit): hero foreground cutout (transparent WebP). It must use the SAME crop and
    // size as the matching background so the silhouette lines up at every width.
    fg: {
      desktop: "/hero/hero-fg.webp",
      mobile: "/hero/hero-fg-mobile.webp",
    },
  },
  orbit: {
    // TODO(aadit): Earth texture. Equirectangular 2:1 (for example 2048×1024). WebP or KTX2, 512 KB or less
    // (`just guards` enforces the size and format for everything in public/textures).
    earth: "/textures/earth-color-4k.webp",
    // TODO(aadit): moon textures, one per tool group. Same format rules as the Earth texture.
    // They can be the same file if you want three identical moons.
    moons: {
      fullstack: "/textures/moon-color-4k.webp",
      data: "/textures/mars-color-4k.webp",
      tools: "/textures/brown-color-4k.webp",
    } satisfies Record<ToolGroupSlug, string>,
    // TODO(aadit): a still screenshot of the orbit scene, shown while three.js loads. 16:9 WebP,
    // about 1600×900. Easiest: take it from the running site once the textures are in.
    fallback: "/orbit/orbit-fallback.webp",
    // TODO(aadit): Bitcount Grid Double as a .ttf (download the family from Google Fonts and copy the
    // static or variable TTF here). Used for the 3D text ring, which cannot use the web font.
    ringFont: "/fonts/bitcount-grid-double.ttf",
  },
  // TODO(aadit): pixel-art sprite for the error and not-found page. Any square size, PNG or WebP.
  // It is drawn at 96×96 with pixelated scaling; until it exists the slot stays empty.
  errorSprite: "/sprites/error.png",
} as const;
