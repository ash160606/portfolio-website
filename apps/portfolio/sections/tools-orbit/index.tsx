import { site, timeline, tools } from "@portfolio/content";
import { assets } from "../../assets";
import { publicAsset } from "../../lib/public-asset";
import { OrbitClient } from "./orbit-client";
import type { OrbitAssets } from "./types";

/** "My Ecosystem": Earth with one moon per tool group. The scene itself is client-only and lazy. */
export function ToolsOrbit() {
  const copy = site.sections.tools;
  const groups = tools.map((group) => ({
    slug: group.slug,
    title: group.title,
    tools: group.tools.map((tool) => tool.name),
  }));

  // Only paths whose files exist reach the client; the rest fall back quietly.
  const available: OrbitAssets = {
    earth: publicAsset(assets.orbit.earth),
    moons: Object.fromEntries(
      Object.entries(assets.orbit.moons).map(([slug, path]) => [slug, publicAsset(path)]),
    ),
    fallback: publicAsset(assets.orbit.fallback),
    ringFont: publicAsset(assets.orbit.ringFont),
  };

  return (
    <section
      id="tools"
      aria-labelledby="tools-title"
      className="mx-auto flex w-full max-w-[96rem] flex-col gap-6 px-4 py-16 md:px-8"
    >
      <h2 id="tools-title" className="font-display text-2xl md:text-3xl">
        {copy.title}
      </h2>
      <OrbitClient
        groups={groups}
        copy={copy}
        assets={available}
        timeline={{
          entries: timeline,
          copy: { ...site.sections.timeline, sound: site.sections.sound.label },
        }}
      />
    </section>
  );
}
