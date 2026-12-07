import type { z } from "zod";
import { PLACEHOLDER, type Project } from "../schemas";

/** Project cards. `slug` matches the project's timeline entry id. */
export const projects: z.input<typeof Project>[] = [
  {
    slug: "insight-ubc",
    title: "InsightUBC",
    summary: "A fullstack web-app to host complex queries over historical course offerings at UBC",
    detail:
      "Using TypeScript + Express.js to design a RESTFul API, support large batch uploads through .zip files, design a React frontend to support CRUD Operations",
    stack: ["TypeScript", "Express.js", "React"],
    links: [],
    image: PLACEHOLDER,
  },
  {
    slug: "email-summarizer",
    title: "UBC Email Summarizer",
    summary:
      "Developed a web automation to solve a problem in my own life, hosted it on Google Cloud Console",
    detail:
      "Applying what I learnt from a year of Computer Science and experimenting in my own time",
    stack: ["Google Cloud"],
    links: [],
    image: PLACEHOLDER,
  },
  {
    slug: "snooker-app",
    title: "Snooker Scorekeeping App",
    summary: "Used Java Swing to track scores for multiple concurrent snooker games",
    detail: "Intro to Software Construction, OOP Best Practices and Test Driven Development",
    stack: ["Java", "Java Swing"],
    links: [],
    image: PLACEHOLDER,
  },
  {
    slug: "mnist-classifier",
    title: "Binary Classifier on the MNIST Dataset",
    summary:
      "Entered the world of Machine Learning through image classification - 99% accuracy on held out test set",
    detail:
      "Getting proficient with Python, understanding vectorized scripting, ML Training principles (k-fold cross-validation, parameter fine-tuning, blind testing)",
    stack: ["Python"],
    links: [],
    image: PLACEHOLDER,
  },
  {
    slug: "tidal-regression",
    title: "Tidal Height Regression Model",
    summary: "Used real data from Steveston Harbor",
    detail:
      "Building a strong base in Python (TensorFlow, scikit-learn) and developed an intuition for data science + analysis.",
    stack: ["Python", "TensorFlow", "scikit-learn"],
    links: [],
    image: PLACEHOLDER,
  },
];
