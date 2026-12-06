import { ColdStartScreen } from "../sections/cold-start";
import { Hero } from "../sections/hero";
import { SocialLinks } from "../sections/social-links";
import { ToolsOrbit } from "../sections/tools-orbit";

export default function HomePage() {
  return (
    <>
      <ColdStartScreen />
      <Hero />
      <SocialLinks />
      <ToolsOrbit />
    </>
  );
}
