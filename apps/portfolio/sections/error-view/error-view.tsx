"use client";

import { site } from "@portfolio/content";
import { useState } from "react";

/**
 * The error and not-found page: one line and a pixel sprite. The sprite slot
 * keeps its size whether or not the file exists, and a missing or broken file
 * just leaves it empty.
 */
export function ErrorView({ sprite }: { sprite?: string | undefined }) {
  const [broken, setBroken] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <div aria-hidden className="size-24">
        {sprite && !broken && (
          // biome-ignore lint/performance/noImgElement: a tiny pixel sprite; next/image's resampling would blur it.
          <img
            src={sprite}
            alt=""
            width={96}
            height={96}
            onError={() => setBroken(true)}
            className="size-full object-contain [image-rendering:pixelated]"
          />
        )}
      </div>
      <h1 className="font-display text-2xl md:text-3xl">{site.error.message}</h1>
    </div>
  );
}
