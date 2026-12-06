import { describe, expect, it } from "vitest";
import { cn, mergeClassName } from "./cn";

describe("cn", () => {
  it("lets later token classes win over earlier ones", () => {
    expect(cn("bg-primary text-base rounded-button", "bg-surface text-lg rounded-card")).toBe(
      "bg-surface text-lg rounded-card",
    );
  });

  it("keeps a text colour and a text size together", () => {
    expect(cn("text-muted text-sm")).toBe("text-muted text-sm");
  });

  it("merges token durations", () => {
    expect(cn("duration-fast", "duration-slow")).toBe("duration-slow");
  });
});

describe("mergeClassName", () => {
  it("merges a string className", () => {
    expect(mergeClassName("px-4 bg-primary", "bg-surface")).toBe("px-4 bg-surface");
  });

  it("wraps a function className and passes state through", () => {
    const merged = mergeClassName<{ disabled: boolean }>("px-4", (s) =>
      s.disabled ? "opacity-50" : undefined,
    );
    expect(typeof merged).toBe("function");
    if (typeof merged === "function") expect(merged({ disabled: true })).toBe("px-4 opacity-50");
  });
});
