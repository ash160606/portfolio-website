import { site } from "@portfolio/content";
import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { assets } from "../../assets";
import { publicAsset } from "../../lib/public-asset";
import { TypedName } from "./typed-name";

/**
 * Where the name sits in the banner, as a percentage of its box. Tune these once
 * the real background and cutout are in, so the silhouette overlaps the name.
 */
const namePosition = {
  "--hero-name-x": "50%",
  "--hero-name-bottom": "20%", // the name's baseline box sits this far up from the banner's bottom
  "--hero-focus": "50% 35%", // object-position shared by both image layers
} as CSSProperties;

type Layer = { desktop: string; mobile: string };

/**
 * One art-directed <picture>: the desktop crop at 768px and up, the mobile crop
 * below. Both layers use identical sizing and object-position so the cutout
 * stays aligned with the background at every width.
 */
function LayerPicture({
  layer,
  priority = false,
  className,
}: {
  layer: Layer;
  priority?: boolean;
  className: string;
}) {
  const { bg } = assets.hero;
  const desktop = publicAsset(layer.desktop);
  const mobile = publicAsset(layer.mobile) ?? desktop;
  // TODO(aadit): nothing renders for this layer until its files exist (see assets.ts).
  if (!desktop || !mobile) return null;
  const common = { alt: "", sizes: "100vw", quality: 85 } as const;
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    ...common,
    src: desktop,
    width: bg.width.desktop,
    height: bg.height.desktop,
  });
  const {
    props: { srcSet: mobileSrcSet, ...img },
  } = getImageProps({
    ...common,
    src: mobile,
    width: bg.width.mobile,
    height: bg.height.mobile,
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : "auto",
  });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
      <source srcSet={mobileSrcSet} />
      <img {...img} alt="" className={className} />
    </picture>
  );
}

const layerClass = "absolute inset-0 size-full object-cover [object-position:var(--hero-focus)]";

/**
 * Ultrawide banner, back to front:
 *   1. background photo (LCP, high priority)
 *   2. the name (white, typed out on first view)
 *   3. foreground cutout, so the silhouette stands in front of the name
 *   4. merge fade into the page colour
 * The section's own surface colour shows while the images are missing.
 */
export function Hero() {
  return (
    <section
      data-boot-images
      aria-labelledby="hero-title"
      style={namePosition}
      className="relative isolate aspect-[4/5] max-h-[90svh] w-full overflow-hidden bg-surface md:aspect-[21/9]"
    >
      <LayerPicture layer={assets.hero.bg} priority className={layerClass} />

      {/* Wraps onto two lines only if it cannot fit one (narrow phones). */}
      <TypedName
        id="hero-title"
        text={site.name}
        className="absolute bottom-(--hero-name-bottom) left-(--hero-name-x) w-max max-w-[96%] -translate-x-1/2 text-balance text-center font-display text-hero text-on-image leading-none"
      />

      <LayerPicture layer={assets.hero.fg} className={`pointer-events-none ${layerClass}`} />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/5 bg-linear-to-b from-transparent to-bg"
      />
    </section>
  );
}
