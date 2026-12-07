import { z } from "zod";

/** Marks text that is not written yet. Searchable, and allowed by every schema. */
export const PLACEHOLDER = "[PLACEHOLDER]";

/** `YYYY-MM`, for example "2026-09". */
export const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "expected YYYY-MM");

/** An absolute https URL, a mailto: link, or a root-relative path to a file in public/. */
const href = z.string().regex(/^(https:\/\/|mailto:|\/)/, "expected https://, mailto:, or /path");

const slug = z.string().regex(/^[a-z0-9-]+$/, "expected lowercase-kebab-case");

export const Link = z.object({
  label: z.string(),
  href,
});

export const SiteLink = Link.extend({
  kind: z.enum(["email", "github", "linkedin", "resume"]),
});

export const Site = z.object({
  name: z.string(),
  /** Short role line under the name. */
  role: z.string(),
  /** Hero headline. */
  headline: z.string(),
  bio: z.string(),
  bioShort: z.string(),
  email: z.email(),
  portrait: z.object({ src: href, alt: z.string().min(1) }),
  links: z.array(SiteLink).min(1),
  /** Cold-start loading screen. */
  loading: z.object({
    /** Accessible name of the progress bar. */
    label: z.string(),
    /** Rotating playful lines shown while assets load. */
    messages: z.array(z.string()).min(1),
  }),
  /** The error and not-found page. */
  error: z.object({ message: z.string() }),
  /** Section headings and UI copy, so sections hold no text literals. */
  sections: z.object({
    /** The row of social links under the hero. */
    social: z.object({
      /** Accessible name of the links' nav landmark. */
      label: z.string(),
    }),
    tools: z.object({
      title: z.string(),
      /** Shown under the scene before anything is selected. */
      hint: z.string(),
      /** Label of the button that zooms back out. */
      back: z.string(),
      /** Accessible label for the Earth button (the timeline entry point). */
      earth: z.string(),
      /** Screen-reader suffix on a focused group's title, which opens its tool list. */
      details: z.string(),
      /** Label of the button that closes a group's tool list. */
      close: z.string(),
    }),
    timeline: z.object({
      /** Button on the Earth dome shot that opens the timeline. */
      open: z.string(),
      /** Dialog title. */
      title: z.string(),
      close: z.string(),
      /** Expands an entry's detail. */
      more: z.string(),
      kinds: z.object({ work: z.string(), education: z.string(), project: z.string() }),
      /** The optional mini game inside the timeline. */
      game: z.object({
        /** Label of the on/off toggle. */
        toggle: z.string(),
        /** Keyboard help, shown while playing on larger screens. */
        hint: z.string(),
        /** Accessible names of the mobile control buttons. */
        left: z.string(),
        right: z.string(),
        jump: z.string(),
      }),
    }),
    /** The sound on/off button in the corner. */
    sound: z.object({
      /** Accessible name. Stays the same either way; aria-pressed carries on/off. */
      label: z.string(),
    }),
  }),
});

export const TimelineEntry = z.object({
  id: slug,
  kind: z.enum(["work", "education", "project"]),
  title: z.string(),
  org: z.string(),
  start: yearMonth,
  end: yearMonth.nullable(), // null = present
  summary: z.string().max(240),
  /** Longer text, shown when an entry is expanded. */
  detail: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const ToolGroup = z.object({
  /** Keys the moon texture in apps/portfolio/assets.ts. */
  slug: z.string().regex(/^[a-z-]+$/),
  title: z.string(),
  blurb: z.string(),
  tools: z
    .array(
      z.object({
        name: z.string(),
        /** Timeline entry ids where the tool was used. */
        usedIn: z.array(z.string()).min(1),
      }),
    )
    .min(1),
});

export const Project = z.object({
  slug,
  title: z.string(),
  summary: z.string().max(240),
  /** Longer text for the detail dialog. */
  detail: z.string().optional(),
  stack: z.array(z.string()).min(1),
  links: z.array(Link).default([]),
  /** Path to an image in public/, or PLACEHOLDER. */
  image: z.string(),
});

export type Link = z.infer<typeof Link>;
export type SiteLink = z.infer<typeof SiteLink>;
export type Site = z.infer<typeof Site>;
export type TimelineEntry = z.infer<typeof TimelineEntry>;
export type ToolGroup = z.infer<typeof ToolGroup>;
export type Project = z.infer<typeof Project>;
