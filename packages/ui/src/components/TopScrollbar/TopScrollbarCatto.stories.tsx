// @ccatto/ui - TopScrollbarCatto Stories
import type { Meta, StoryObj } from "@storybook/react";
import TopScrollbarCatto from "./TopScrollbarCatto";

const meta = {
  title: "Components/TopScrollbarCatto",
  component: TopScrollbarCatto,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof TopScrollbarCatto>;

export default meta;
type Story = StoryObj<typeof meta>;

// A block wider than the viewport so both scrollbars appear.
const WideContent = () => (
  <div className="flex gap-4" style={{ width: "2000px" }}>
    {Array.from({ length: 20 }, (_, i) => (
      <div
        key={i}
        className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-theme-border bg-theme-surface text-theme-text"
      >
        {i + 1}
      </div>
    ))}
  </div>
);

export const Default: Story = {
  render: () => (
    <div className="max-w-xl">
      <TopScrollbarCatto>
        <WideContent />
      </TopScrollbarCatto>
    </div>
  ),
};

export const Hidden: Story = {
  render: () => (
    <div className="max-w-xl">
      <TopScrollbarCatto showTopScrollbar={false}>
        <WideContent />
      </TopScrollbarCatto>
    </div>
  ),
};

// Sticky top bar stays reachable while scrolling a tall container vertically.
export const StickyInTallContainer: Story = {
  render: () => (
    <div className="h-64 max-w-xl overflow-y-auto border border-theme-border">
      <TopScrollbarCatto stickyTop>
        <div style={{ width: "2000px" }}>
          {Array.from({ length: 12 }, (_, row) => (
            <div key={row} className="flex gap-4 p-2">
              {Array.from({ length: 20 }, (_, i) => (
                <div
                  key={i}
                  className="flex h-12 w-24 shrink-0 items-center justify-center rounded border border-theme-border bg-theme-surface text-theme-text"
                >
                  {row + 1}.{i + 1}
                </div>
              ))}
            </div>
          ))}
        </div>
      </TopScrollbarCatto>
    </div>
  ),
};

export const NoOverflowAutoHides: Story = {
  render: () => (
    <div className="max-w-xl">
      <TopScrollbarCatto>
        <div className="rounded-lg border border-theme-border bg-theme-surface p-4 text-theme-text">
          Narrow content that fits. The top scrollbar stays hidden.
        </div>
      </TopScrollbarCatto>
    </div>
  ),
};
