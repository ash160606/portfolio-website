import type { z } from "zod";
import type { Site } from "../schemas";

const email = "shahaadit2016@gmail.com";

export const site: z.input<typeof Site> = {
  name: "Aadit Shah",
  role: "Software Development | Data Analysis & Visualization | Student @ UBC | Science Co-op Program",
  headline: "I build clean solutions for messy problems.",
  bio: "I build clean solutions for messy problems. Excited to chat about any opportunities across Canada, and equally ready to relocate! This portfolio is a way for me to show you what I've done so far. I plan to keep updating it as I gain more experience and skills, so make sure to keep coming back!",
  bioShort:
    "I build clean solutions for messy problems! Open to work across Canada, and would LOVE to discuss anything tech",
  email,
  portrait: { src: "/me.png", alt: "Portrait photo of Aadit Shah" },
  links: [
    { kind: "email", label: "Email", href: `mailto:${email}` },
    { kind: "github", label: "GitHub", href: "https://github.com/ash160606" },
    { kind: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/ashah16" },
    { kind: "resume", label: "Resume", href: "/resume.pdf" },
  ],
  loading: {
    label: "Loading the site",
    // [PLACEHOLDER] playful loading lines, shown in rotation. Write your own.
    messages: [
      "[PLACEHOLDER] Polishing the moons…",
      "[PLACEHOLDER] Spinning up the Earth…",
      "[PLACEHOLDER] Watering the branch…",
      "[PLACEHOLDER] Counting pixels…",
    ],
  },
  error: { message: "An error occurred :(" },
  sections: {
    social: { label: "Contact and profiles" },
    tools: {
      title: "My Tools",
      hint: "Click to explore oMo",
      back: "Back to orbit",
      earth: "Earth: my journey",
    },
    timeline: {
      open: "Climb my journey",
      title: "My Journey",
      close: "Back to Earth",
      more: "More",
      kinds: { work: "Work", education: "Education", project: "Project" },
      game: {
        toggle: "Game mode",
        hint: "A / D to move, W to jump",
        left: "Move left",
        right: "Move right",
        jump: "Jump",
      },
    },
  },
};
