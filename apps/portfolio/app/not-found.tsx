import { assets } from "../assets";
import { publicAsset } from "../lib/public-asset";
import { ErrorView } from "../sections/error-view";

export default function NotFound() {
  return <ErrorView sprite={publicAsset(assets.errorSprite)} />;
}
