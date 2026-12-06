import { describe, expect, it } from "vitest";
import { PLACEHOLDER, projects, site, timeline, tools } from "./index";

describe("site", () => {
  it("has one link of each kind", () => {
    const kinds = site.links.map((l) => l.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it("has at least one loading message", () => {
    expect(site.loading.messages.length).toBeGreaterThan(0);
  });
});

describe("timeline", () => {
  it("has unique ids", () => {
    const ids = timeline.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is sorted newest first by start", () => {
    const starts = timeline.map((e) => e.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });

  it("never ends before it starts", () => {
    for (const e of timeline) {
      if (e.end !== null) expect(e.end >= e.start, e.id).toBe(true);
    }
  });
});

describe("tools", () => {
  it("has exactly three groups with unique slugs, one per moon", () => {
    expect(tools).toHaveLength(3);
    expect(new Set(tools.map((g) => g.slug)).size).toBe(3);
  });

  it("only references timeline entries that exist", () => {
    const ids = new Set(timeline.map((e) => e.id));
    for (const group of tools) {
      for (const tool of group.tools) {
        for (const ref of tool.usedIn) {
          if (ref !== PLACEHOLDER) expect(ids.has(ref), `${tool.name} → ${ref}`).toBe(true);
        }
      }
    }
  });
});

describe("projects", () => {
  it("has unique slugs, each matching a project timeline entry", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const projectIds = new Set(timeline.filter((e) => e.kind === "project").map((e) => e.id));
    for (const slug of slugs) expect(projectIds.has(slug), slug).toBe(true);
  });
});
