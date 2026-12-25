// @ccatto/ui - TimezoneSelectCatto Tests
import { describe, expect, it, vi } from "vitest";
import TimezoneSelectCatto from "../../components/TimezoneSelect/TimezoneSelectCatto";
import { fireEvent, render, screen } from "../test-utils";

const timezones = [
  { value: "America/New_York", label: "Eastern Time", region: "Americas" },
  { value: "America/Chicago", label: "Central Time", region: "Americas" },
  { value: "Europe/London", label: "London", region: "Europe" },
];

describe("TimezoneSelectCatto", () => {
  it("opens and lists timezone options", () => {
    const { container } = render(
      <TimezoneSelectCatto timezones={timezones} onChange={vi.fn()} />
    );
    fireEvent.click(screen.getByText("Select timezone..."));
    expect(container.textContent).toContain("Eastern Time");
  });

  it("rounds options (rounded-md) and insets the options list (p-1) so corners are not clipped", () => {
    const { container } = render(
      <TimezoneSelectCatto timezones={timezones} onChange={vi.fn()} />
    );
    fireEvent.click(screen.getByText("Select timezone..."));

    const listbox = container.querySelector('[role="listbox"]') as HTMLElement;
    expect(listbox).toBeTruthy();
    expect(listbox.className).toContain("p-1");

    const option = container.querySelector('[role="option"]') as HTMLElement;
    expect(option).toBeTruthy();
    expect(option.className).toContain("rounded-md");
  });
});
