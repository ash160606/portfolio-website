import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tile } from "./tile";

const meta = {
  title: "Components/Tile",
  component: Tile,
  args: {
    tone: "clay",
    size: "md",
    children: (
      <div className="flex max-w-xs flex-col gap-1">
        <span className="text-xs">2025 · Work</span>
        <h3 className="font-display text-lg">Embossed clay tile</h3>
        <p className="font-prose text-md">The shared surface for every card on the site.</p>
      </div>
    ),
  },
  argTypes: {
    tone: { control: "inline-radio", options: ["clay", "surface"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
} satisfies Meta<typeof Tile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Clay: Story = {};
export const Surface: Story = { args: { tone: "surface" } };
export const Small: Story = { args: { size: "sm" } };
export const AsListItem: Story = {
  render: (args) => (
    <ul>
      <Tile {...args} render={<li />} />
    </ul>
  ),
};
