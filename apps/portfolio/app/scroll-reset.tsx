"use client";

import { useEffect } from "react";

/** Every page load starts on the hero: the browser does not restore the previous scroll position. */
export function ScrollReset() {
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
