import type { Meta, StoryObj } from "@storybook/react-vite";
import * as Collapsible from "./collapsible";

const meta = { title: "Components/Collapsible" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Example({ open }: { open?: boolean }) {
  return (
    <Collapsible.Root defaultOpen={open} className="w-72">
      <Collapsible.Trigger>More</Collapsible.Trigger>
      <Collapsible.Panel>
        <p className="font-prose text-md">The longer detail of a timeline entry.</p>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export const Closed: Story = { render: () => <Example /> };
export const Open: Story = { render: () => <Example open /> };
