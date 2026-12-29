import type { Meta, StoryObj } from "@storybook/react";
import InlineLoadingCatto from "./InlineLoadingCatto";

const meta = {
  title: "Components/Loading/InlineLoading",
  component: InlineLoadingCatto,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof InlineLoadingCatto>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const WithText: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <InlineLoadingCatto />
      <span className="text-gray-600 dark:text-gray-300">Loading...</span>
    </div>
  ),
};

export const Pickleball: Story = {
  args: { variant: "pickleball", size: "lg", message: "Loading..." },
};

export const PickleballSizes: Story = {
  render: () => (
    <div className="flex items-center gap-8">
      <InlineLoadingCatto variant="pickleball" size="sm" padding="none" />
      <InlineLoadingCatto variant="pickleball" size="md" padding="none" />
      <InlineLoadingCatto variant="pickleball" size="lg" padding="none" />
    </div>
  ),
};

export const SportBalls: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-8">
      {(
        [
          "pickleball",
          "tennis",
          "soccer",
          "baseball",
          "softball",
          "volleyball",
          "hockey",
        ] as const
      ).map((v) => (
        <div key={v} className="flex flex-col items-center gap-2">
          <InlineLoadingCatto variant={v} size="lg" padding="none" />
          <span className="text-xs text-gray-500 dark:text-gray-400">{v}</span>
        </div>
      ))}
    </div>
  ),
};

export const PickleballInButton: Story = {
  render: () => (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-lg bg-theme-secondary px-4 py-2 font-medium text-theme-on-secondary"
      disabled
    >
      <span className="h-5 w-5">
        <InlineLoadingCatto variant="pickleball" size="sm" padding="none" />
      </span>
      Saving...
    </button>
  ),
};
