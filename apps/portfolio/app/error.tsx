"use client";

import { assets } from "../assets";
import { ErrorView } from "../sections/error-view";

/** Errors inside the root layout. The sprite hides itself if its file is missing. */
export default function RouteError() {
  return <ErrorView sprite={assets.errorSprite} />;
}
