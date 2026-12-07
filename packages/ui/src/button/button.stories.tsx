import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { buttonVariants } from "./button-variants";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Get in touch", variant: "primary", size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "link"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Link: Story = { args: { variant: "link" } };
export const Small: Story = { args: { size: "sm" } };
export const Disabled: Story = { args: { disabled: true } };

/**
 * Navigation uses a real `<a>` styled with `buttonVariants`. Base UI Button
 * would give an anchor role="button", which hides that it navigates.
 */
export const LinkStyledAsButton: Story = {
  render: (args) => (
    <a href="/resume.pdf" className={buttonVariants({ variant: args.variant, size: args.size })}>
      Resume
    </a>
  ),
};

/** Every variant × state on one screen. Hover and press the live buttons to see those states. */
export const Matrix: Story = {
  render: () => (
    <div className="grid grid-cols-[auto_repeat(3,auto)] items-center gap-4">
      <span />
      <span className="text-sm text-muted">default</span>
      <span className="text-sm text-muted">focus-visible (Tab)</span>
      <span className="text-sm text-muted">disabled</span>
      {(["primary", "secondary", "link"] as const).map((variant) => (
        <div key={variant} className="contents">
          <span className="text-sm">{variant}</span>
          <Button variant={variant}>Default</Button>
          <Button variant={variant}>Tab to me</Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
        </div>
      ))}
    </div>
  ),
};
