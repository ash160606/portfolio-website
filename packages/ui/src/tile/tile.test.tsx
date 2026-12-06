import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tile } from "./tile";
import { tileVariants } from "./tile-variants";

describe("Tile", () => {
  it("renders an embossed clay article by default", () => {
    render(<Tile aria-label="entry">Hello</Tile>);
    const tile = screen.getByRole("article", { name: "entry" });
    expect(tile).toHaveClass("bg-primary", "shadow-emboss", "rounded-card", "p-5");
  });

  it("applies the surface tone and sm size", () => {
    render(
      <Tile tone="surface" size="sm" aria-label="t">
        x
      </Tile>,
    );
    expect(screen.getByRole("article")).toHaveClass("bg-surface", "p-3");
  });

  it("lets a caller className win", () => {
    render(
      <Tile className="p-8 bg-surface-raised" aria-label="t">
        x
      </Tile>,
    );
    const tile = screen.getByRole("article");
    expect(tile).toHaveClass("p-8", "bg-surface-raised");
    expect(tile).not.toHaveClass("p-5", "bg-primary");
  });

  it("swaps the element with the render prop", () => {
    render(
      <ul>
        <Tile render={<li />}>item</Tile>
      </ul>,
    );
    expect(screen.getByRole("listitem")).toHaveClass("shadow-emboss");
  });

  it("exports the variants for plain elements", () => {
    expect(tileVariants()).toContain("shadow-emboss");
  });
});
