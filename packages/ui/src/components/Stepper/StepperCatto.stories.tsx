// @ccatto/ui - StepperCatto Stories
import type { Meta, StoryObj } from "@storybook/react";
import StepperCatto from "./StepperCatto";

const TOURNAMENT_STEPS = [
  { label: "Created" },
  { label: "Divisions" },
  { label: "Adding teams" },
  { label: "Seeding" },
  { label: "Bracket ready" },
  { label: "Playing" },
  { label: "Finalized" },
];

const meta = {
  title: "Components/StepperCatto",
  component: StepperCatto,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    currentStep: { control: { type: "number", min: 0, max: 6 } },
    orientation: { control: "select", options: ["horizontal", "vertical"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof StepperCatto>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TournamentProgress: Story = {
  args: { steps: TOURNAMENT_STEPS, currentStep: 2 },
};

export const Finalized: Story = {
  args: { steps: TOURNAMENT_STEPS, currentStep: 6 },
};

export const MobileScroll: Story = {
  args: { steps: TOURNAMENT_STEPS, currentStep: 4 },
  render: (args) => (
    // Narrow container: the stepper scrolls horizontally, centers the current
    // step, and shows the right-edge chevron hint.
    <div className="max-w-xs rounded-lg border border-theme-border p-3">
      <StepperCatto {...args} />
    </div>
  ),
};

export const Vertical: Story = {
  args: {
    orientation: "vertical",
    currentStep: 1,
    steps: [
      { label: "Account", description: "Create your login" },
      { label: "Profile", description: "Add your details" },
      { label: "Confirm", description: "Review and submit" },
    ],
  },
};

export const Clickable: Story = {
  args: {
    steps: TOURNAMENT_STEPS,
    currentStep: 3,
    onStepClick: (i, step) => alert(`Go to step ${i + 1}: ${step.label}`),
  },
};

export const Small: Story = {
  args: { steps: TOURNAMENT_STEPS, currentStep: 2, size: "sm" },
};

export const Large: Story = {
  args: { steps: TOURNAMENT_STEPS, currentStep: 2, size: "lg" },
};
