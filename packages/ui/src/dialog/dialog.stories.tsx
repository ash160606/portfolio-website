import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import * as Dialog from "./dialog";

const meta = { title: "Components/Dialog" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ variant, open }: { variant: "modal" | "fullscreen"; open?: boolean }) {
  return (
    <Dialog.Root defaultOpen={open}>
      <Dialog.Trigger render={<Button />}>Open {variant}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup variant={variant}>
          <div className="flex flex-col gap-4 p-6">
            <Dialog.Title>Project details</Dialog.Title>
            <Dialog.Description>Escape or the button closes this dialog.</Dialog.Description>
            <Dialog.Close render={<Button variant="secondary" />}>Close</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const Closed: Story = { render: () => <Example variant="modal" /> };
export const OpenModal: Story = { render: () => <Example variant="modal" open /> };
export const OpenFullscreen: Story = { render: () => <Example variant="fullscreen" open /> };
