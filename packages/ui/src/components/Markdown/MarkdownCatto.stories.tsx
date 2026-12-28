// @ccatto/ui - MarkdownCatto Stories
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import MarkdownCatto from "./MarkdownCatto";
import MarkdownEditorCatto from "./MarkdownEditorCatto";

const SAMPLE = `# League Rules

Welcome to the **Catto Pickleball League**. Please review the rules below.

## 1. Format

- Round robin, then a single-elimination bracket
  - Seeding is by win percentage
  - Ties broken by head-to-head, then point differential
- Games to **11**, win by 2

## 2. Scoring

| Result | Points | Notes                 |
| ------ | ------ | --------------------- |
| Win    | 2      | Regulation or OT      |
| Tie    | 1      | Pool play only        |
| Loss   | 0      | Bonus at 6+ points    |

> Captains must confirm scores within 24 hours.

See the [full handbook](https://example.com/handbook) for details.

Use \`/standings\` to view the table, or run:

\`\`\`
rz standings --league demo
\`\`\`

---

Questions? Contact your commissioner.
`;

const meta = {
  title: "Components/MarkdownCatto",
  component: MarkdownCatto,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof MarkdownCatto>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RuleSet: Story = {
  args: { content: SAMPLE },
  render: (args) => (
    <div className="max-w-2xl">
      <MarkdownCatto {...args} />
    </div>
  ),
};

export const Small: Story = {
  args: { content: SAMPLE, size: "sm" },
  render: (args) => (
    <div className="max-w-2xl">
      <MarkdownCatto {...args} />
    </div>
  ),
};

export const WideTableScrolls: Story = {
  args: {
    content: [
      "| Team | GP | W | L | PF | PA | Diff | Streak | Last 5 |",
      "| ---- | -- | - | - | -- | -- | ---- | ------ | ------ |",
      "| The Nomads | 9 | 8 | 1 | 99 | 42 | +57 | W4 | WWWWL |",
      "| Dill Breakers | 9 | 6 | 3 | 88 | 61 | +27 | L1 | WWLWL |",
    ].join("\n"),
  },
  render: (args) => (
    // Narrow container to demonstrate the table scrolls instead of overflowing.
    <div className="max-w-sm rounded-lg border border-theme-border p-3">
      <MarkdownCatto {...args} />
    </div>
  ),
};

export const Editor: StoryObj = {
  render: () => {
    const [value, setValue] = useState(SAMPLE);
    return (
      <div className="max-w-2xl">
        <MarkdownEditorCatto value={value} onChange={setValue} />
      </div>
    );
  },
};
