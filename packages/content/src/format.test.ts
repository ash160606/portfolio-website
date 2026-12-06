import { describe, expect, it } from "vitest";
import { formatRange } from "./format";

describe("formatRange", () => {
  it.each([
    ["2024-09", null, "Sep 2024 – Present"],
    ["2025-06", "2025-06", "Jun 2025"],
    ["2025-03", "2025-04", "Mar – Apr 2025"],
    ["2025-09", "2026-04", "Sep 2025 – Apr 2026"],
    ["2025-12", "2026-01", "Dec 2025 – Jan 2026"],
  ] as const)("(%s, %s) → %s", (start, end, expected) => {
    expect(formatRange(start, end)).toBe(expected);
  });
});
