import type { z } from "zod";
import { PLACEHOLDER, type ToolGroup } from "../schemas";

/** Exactly three groups, one per orbiting moon. `usedIn` holds timeline entry ids. */
export const tools: z.input<typeof ToolGroup>[] = [
  {
    slug: "fullstack",
    title: "FullStack Development",
    blurb: PLACEHOLDER,
    tools: [
      { name: "TypeScript", usedIn: ["insight-ubc"] },
      { name: "Playwright", usedIn: ["codhers"] },
      { name: "Django", usedIn: [PLACEHOLDER] },
      { name: "React", usedIn: ["insight-ubc"] },
      { name: "REST APIs", usedIn: ["insight-ubc"] },
      { name: "Java", usedIn: ["snooker-app"] },
      { name: "Next.js", usedIn: [PLACEHOLDER] },
      { name: "PixiJS", usedIn: ["codhers"] },
      { name: "TanStack", usedIn: [PLACEHOLDER] },
    ],
  },
  {
    slug: "data",
    title: "Data Analysis",
    blurb: PLACEHOLDER,
    tools: [
      { name: "Python", usedIn: ["tidal-regression", "mnist-classifier", "abjayon-internship"] },
      { name: "scikit-learn", usedIn: ["tidal-regression"] },
      { name: "pandas", usedIn: [PLACEHOLDER] },
      { name: "NumPy", usedIn: [PLACEHOLDER] },
      { name: "PyTorch", usedIn: [PLACEHOLDER] },
      { name: "seaborn/Matplotlib", usedIn: [PLACEHOLDER] },
      { name: "Linear Regression", usedIn: ["tidal-regression"] },
      { name: "Classification Models", usedIn: ["mnist-classifier"] },
    ],
  },
  {
    slug: "tools",
    title: "Tools & Platforms",
    blurb: PLACEHOLDER,
    tools: [
      { name: "Git", usedIn: [PLACEHOLDER] },
      { name: "Docker", usedIn: [PLACEHOLDER] },
      { name: "Vercel", usedIn: [PLACEHOLDER] },
      { name: "Github Actions", usedIn: [PLACEHOLDER] },
      { name: "PostgreSQL", usedIn: [PLACEHOLDER] },
      { name: "Cloudflare R2", usedIn: ["codhers"] },
      { name: "Capacitor.js", usedIn: ["codhers"] },
    ],
  },
];
