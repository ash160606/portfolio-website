import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import { buttonVariants } from "./button-variants";

describe("Button", () => {
  it("renders a native button with primary md defaults", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("bg-primary", "min-h-12");
  });

  it.each([
    ["primary", "bg-primary"],
    ["secondary", "bg-surface"],
    ["link", "text-accent-text"],
  ] as const)("applies the %s variant", (variant, expected) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(expected);
  });

  it("applies the sm size with a 44px minimum height", () => {
    render(<Button size="sm">Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("min-h-11", "text-sm");
  });

  it("lets a caller className win over a default class", () => {
    render(<Button className="bg-surface-raised">Go</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("bg-surface-raised");
    expect(button).not.toHaveClass("bg-primary");
  });

  it("accepts a state function as className", () => {
    render(
      <Button disabled className={(state) => (state.disabled ? "is-off" : "is-on")}>
        Go
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass("is-off", "bg-primary");
  });

  it("swaps the element with the render prop and keeps button semantics", () => {
    render(
      <Button nativeButton={false} render={<span />}>
        Menu
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button.tagName).toBe("SPAN");
    expect(button).toHaveAttribute("tabindex", "0");
    expect(button).toHaveClass("bg-primary");
  });

  it("exports buttonVariants so a real <a> can share the look", () => {
    render(
      <a href="/resume.pdf" className={buttonVariants({ variant: "secondary" })}>
        Resume
      </a>,
    );
    const link = screen.getByRole("link", { name: "Resume" });
    expect(link).toHaveClass("bg-surface", "min-h-12");
  });

  it("exposes disabled state as a data attribute and ignores clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-disabled");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("activates with Enter and Space", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Go</Button>);
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("passes ref through as a normal prop", () => {
    let node: HTMLElement | null = null;
    render(
      <Button
        ref={(el) => {
          node = el;
        }}
      >
        Go
      </Button>,
    );
    expect(node).toBe(screen.getByRole("button"));
  });
});
