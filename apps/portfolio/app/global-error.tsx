"use client";

import { assets } from "../assets";
import { ErrorView } from "../sections/error-view";
import { fontVariables } from "./fonts";
import "./globals.css";

/** Errors in the root layout itself. Replaces the layout, so it brings its own <html> and <body>. */
export default function GlobalError() {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh bg-bg font-ui text-base text-text">
        <main id="main">
          <ErrorView sprite={assets.errorSprite} />
        </main>
      </body>
    </html>
  );
}
