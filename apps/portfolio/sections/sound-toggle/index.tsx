import { site } from "@portfolio/content";
import { assets } from "../../assets";
import type { SoundSources } from "../../lib/audio/sounds";
import { publicAsset } from "../../lib/public-asset";
import { SoundToggleButton } from "./sound-toggle";

/**
 * The page-wide sound toggle, fixed in the bottom-right corner. Server
 * component: only sounds whose files exist reach the browser, so a missing
 * file is never requested (no 404s, no console noise).
 */
export function SoundToggle() {
  const sources: SoundSources = Object.fromEntries(
    Object.entries(assets.audio).flatMap(([name, path]) =>
      publicAsset(path) ? [[name, path]] : [],
    ),
  );
  return (
    <SoundToggleButton label={site.sections.sound.label} placement="fixed" sources={sources} />
  );
}

export { SoundToggleButton } from "./sound-toggle";
