import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "./fonts";
import "./globals.css";
import { SoundToggle } from "../sections/sound-toggle";
import { ScrollReset } from "./scroll-reset";

export const metadata: Metadata = {
  title: "Portfolio",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh bg-bg font-ui text-base text-text">
        <ScrollReset />
        {/* Moves into @portfolio/ui as SkipLink once the component set is designed. */}
        <a
          href="#main"
          className="sr-only rounded-button bg-surface-raised px-4 py-3 text-text focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
        >
          Skip to content
        </a>
        <main id="main">{children}</main>
        <SoundToggle />
      </body>
    </html>
  );
}
