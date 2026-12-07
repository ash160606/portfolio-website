import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../button/button";
import * as Dialog from "./dialog";

function Example({ variant }: { variant?: "modal" | "fullscreen" }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button />}>Open</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup variant={variant} className="extra">
          <Dialog.Title>Journey</Dialog.Title>
          <Dialog.Close render={<Button variant="secondary" />}>Close</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

describe("Dialog", () => {
  it("opens from the trigger as a titled dialog and moves focus inside", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog", { name: "Journey" });
    expect(dialog).toHaveClass("extra", "bg-surface-raised");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  });

  it("applies the fullscreen variant", async () => {
    const user = userEvent.setup();
    render(<Example variant="fullscreen" />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveClass("fixed", "inset-0", "overflow-hidden");
    expect(dialog).not.toHaveClass("bg-surface-raised");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Open" });
    await user.click(trigger);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toHaveFocus();
  });
});
