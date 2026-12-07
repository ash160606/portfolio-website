import type { z } from "zod";
import type { TimelineEntry } from "../schemas";

/** Newest first. `end: null` means the entry is ongoing. */
export const timeline: z.input<typeof TimelineEntry>[] = [
  {
    id: "codhers",
    kind: "work",
    title: "Software Developer",
    org: "CoDHerS",
    start: "2026-05",
    end: null,
    summary: "Web + Game Dev Co-op Position",
    detail:
      "Building an educational web game for minoritized language . Cut asset load times by 60% with Cloudflare R2 edge caching, reduced PixiJS memory use from 1.05 GB to 380 MB, and ported the app to iOS with Capacitor.js. Testing the Sanduq Archive for historical archivists. Writing playwright tests to catch flaky state bugs, ensure autosaving, and authenticated access",
    tags: [],
  },
  {
    id: "insight-ubc",
    kind: "project",
    title: "InsightUBC",
    org: "UBC",
    start: "2026-01",
    end: "2026-04",
    summary: "A fullstack web-app to host complex queries over historical course offerings at UBC",
    detail:
      "Using TypeScript + Express.js to design a RESTFul API, support large batch uploads through .zip files, design a React frontend to support CRUD Operations",
    tags: ["fullstack"],
  },
  {
    id: "second-year",
    kind: "education",
    title: "Second Year Begins!",
    org: "UBC",
    start: "2025-09",
    end: "2025-12",
    summary: "Low Level Development with C, C++, ASM",
    detail:
      "Making a simulation that runs MIPS Based ASM as part of coursework, studying data structures, pathfinding algorithms and C compilers",
    tags: [],
  },
  {
    id: "abjayon-internship",
    kind: "work",
    title: "Meter Data Management Intern",
    org: "Abjayon Technologies",
    start: "2025-06",
    end: "2025-07",
    summary: "First internship experience, working with production-scale data",
    detail:
      "Applying my python proficiency and statistical principles to a place where every mistake had a $$$ cost attached to it",
    tags: ["ml"],
  },
  {
    id: "email-summarizer",
    kind: "project",
    title: "UBC Email Summarizer",
    org: "Personal project",
    start: "2025-06",
    end: "2025-06",
    summary:
      "Developed a web automation to solve a problem in my own life, hosted it on Google Cloud Console",
    detail:
      "Applying what I learnt from a year of Computer Science and experimenting in my own time",
    tags: ["automation"],
  },
  {
    id: "first-year-done",
    kind: "education",
    title: "Finished off first-year strong",
    org: "UBC",
    start: "2025-05",
    end: "2025-05",
    summary: "Finished the year of strong academically with a 90%+ GPA.",
    detail: "Accepted to UBC Science Co-op as a first year applicant",
    tags: [],
  },
  {
    id: "snooker-app",
    kind: "project",
    title: "Snooker Scorekeeping App",
    org: "UBC",
    start: "2025-03",
    end: "2025-04",
    summary: "Used Java Swing to track scores for multiple concurrent snooker games",
    detail: "Intro to Software Construction, OOP Best Practices and Test Driven Development",
    tags: ["fullstack"],
  },
  {
    id: "mnist-classifier",
    kind: "project",
    title: "Binary Classifier on the MNIST Dataset",
    org: "UBC",
    start: "2025-03",
    end: "2025-04",
    summary:
      "Experimenting with Machine Learning through image classification - 99% accuracy on held out test set",
    detail:
      "Getting proficient with Python, understanding vectorized scripting, ML Training principles (k-fold cross-validation, parameter fine-tuning, blind testing)",
    tags: ["ml"],
  },
  {
    id: "tidal-regression",
    kind: "project",
    title: "Tidal Height Regression Model",
    org: "UBC",
    start: "2025-01",
    end: "2025-01",
    summary: "Used real data from Steveston Harbor",
    detail:
      "Building a strong base in Python (TensorFlow, scikit-learn) and developed an intuition for data science + analysis.",
    tags: ["ml"],
  },
  {
    id: "ubc-start",
    kind: "education",
    title: "Started Undergrad",
    org: "UBC",
    start: "2024-09",
    end: null,
    summary: "CS + Stats",
    detail: "Start of a long journey at one of Canada's best institutions",
    tags: [],
  },
];
