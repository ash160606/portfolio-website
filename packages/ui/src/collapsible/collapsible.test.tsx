import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import * as Collapsible from "./collapsible";

function Example() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger className="extra">More</Collapsible.Trigger>
      <Collapsible.Panel>Detail text</Collapsible.Panel>
    </Collapsible.Root>
  );
}

describe("Collapsible", () => {
  it("toggles the panel and aria-expanded", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "More" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Detail text")).toBeNull();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Detail text")).toBeVisible();
  });

  it("merges a caller className and keeps a 44px target", () => {
    render(<Example />);
    expect(screen.getByRole("button")).toHaveClass("extra", "min-h-11");
  });
});
