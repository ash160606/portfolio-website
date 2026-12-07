import { describe, expect, it } from "vitest";
import { TimelineEntry, ToolGroup, yearMonth } from "./schemas";

const entry = {
  id: "x",
  kind: "work",
  title: "t",
  org: "o",
  start: "2025-01",
  end: null,
  summary: "s",
};

describe("schemas", () => {
  it("accepts YYYY-MM and rejects other date shapes", () => {
    expect(yearMonth.safeParse("2026-09").success).toBe(true);
    for (const bad of ["2026-13", "2026-9", "26-09", "2026-09-01"]) {
      expect(yearMonth.safeParse(bad).success, bad).toBe(false);
    }
  });

  it("names the bad field in the error", () => {
    const result = TimelineEntry.safeParse({ ...entry, start: "Sept 2025" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["start"]);
  });

  it("defaults tags to an empty array", () => {
    expect(TimelineEntry.parse(entry).tags).toEqual([]);
  });

  it("caps summary at 240 characters", () => {
    expect(TimelineEntry.safeParse({ ...entry, summary: "a".repeat(241) }).success).toBe(false);
  });

  it("rejects a tool group with no tools", () => {
    const group = { slug: "a", title: "A", blurb: "", tools: [] };
    expect(ToolGroup.safeParse(group).success).toBe(false);
  });
});
