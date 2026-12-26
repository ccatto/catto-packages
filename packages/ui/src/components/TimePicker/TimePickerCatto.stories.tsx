// @ccatto/ui - TimePickerCatto Stories
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import TimePickerCatto from "./TimePickerCatto";

const meta = {
  title: "Components/TimePickerCatto",
  component: TimePickerCatto,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    value: {
      control: "text",
      description: "Selected time as a 24-hour 'HH:mm' string",
    },
    size: {
      control: "select",
      options: ["small", "medium", "large"],
    },
    variant: {
      control: "select",
      options: ["outlined", "filled", "minimal"],
    },
    width: {
      control: "select",
      options: ["auto", "full", "xs", "sm", "md", "lg", "xl"],
    },
    step: {
      control: "number",
    },
    use12Hour: {
      control: "boolean",
    },
    showConfirmButton: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof TimePickerCatto>;

export default meta;
type Story = StoryObj<typeof meta>;

// Interactive wrapper for controlled state (string-first 'HH:mm' contract).
const TimePickerWrapper = (
  props: React.ComponentProps<typeof TimePickerCatto>
) => {
  const [time, setTime] = useState<string | null>(props.value ?? null);
  return (
    <div className="w-72">
      <TimePickerCatto {...props} value={time} onChange={setTime} />
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        Emitted value: {time ?? "null"}
      </p>
    </div>
  );
};

export const Default: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    placeholder: "Select a time",
  },
};

export const WithLabel: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Start time",
    value: "09:00",
  },
};

export const TwelveHour: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Start time (12h display)",
    value: "14:30",
    use12Hour: true,
  },
};

export const FifteenMinuteStep: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Slot time",
    value: "10:00",
    step: 15,
  },
};

export const WithMinMax: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Business hours only (09:00-17:00)",
    value: "12:00",
    minTime: "09:00",
    maxTime: "17:00",
    helperText: "Values outside 9am-5pm are clamped.",
  },
};

export const ConfirmButton: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Start time (confirm to commit)",
    value: "08:00",
    showConfirmButton: true,
    use12Hour: true,
  },
};

export const WithError: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Start time",
    value: null,
    error: "Start time is required",
  },
};

export const Disabled: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Start time",
    value: "09:30",
    disabled: true,
  },
};

export const InvalidValueIsSafe: Story = {
  render: (args) => <TimePickerWrapper {...args} />,
  args: {
    label: "Invalid value renders empty (never crashes)",
    value: "not-a-time",
  },
};
