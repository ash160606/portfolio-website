import { site } from "@portfolio/content";
import { assets } from "../../assets";
import { publicAsset } from "../../lib/public-asset";
import { ColdStart } from "./cold-start";

/** The loading screen for the home page. Server component: only assets that exist are waited on. */
export function ColdStartScreen() {
  const textures = [assets.orbit.earth, ...Object.values(assets.orbit.moons)]
    .map(publicAsset)
    .filter((url): url is string => url !== undefined);

  return (
    <ColdStart
      copy={site.loading}
      textures={[...new Set(textures)]}
      ringFont={publicAsset(assets.orbit.ringFont)}
    />
  );
}
