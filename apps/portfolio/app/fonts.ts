import { Bitcount_Grid_Double, Neuton } from "next/font/google";

// next/font downloads these at build time and serves them from the app's own
// origin. Each exposes a --nf-* variable that tokens.css reads.

/** Display and UI: headings, the hero name, buttons, labels. */
export const display = Bitcount_Grid_Double({
  subsets: ["latin"],
  variable: "--nf-display",
  display: "swap",
});

/** Prose: bios, summaries, long text. */
export const prose = Neuton({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--nf-prose",
  display: "swap",
});

export const fontVariables = [display.variable, prose.variable].join(" ");
