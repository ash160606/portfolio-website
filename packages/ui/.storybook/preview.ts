import type { Preview } from "@storybook/react-vite";
import "./preview.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    // Fail a story's a11y check on any axe violation rather than only warning.
    a11y: { test: "error" },
    controls: { expanded: true },
  },
};

export default preview;
