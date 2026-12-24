// @ccatto/ui - ToggleSwitchCatto Tests
import { describe, expect, it, vi } from "vitest";
import ToggleSwitchCatto from "../../components/ToggleSwitch/ToggleSwitchCatto";
import { fireEvent, render, screen } from "../test-utils";

describe("ToggleSwitchCatto", () => {
  it("renders a checkbox-role switch with a label", () => {
    render(<ToggleSwitchCatto label="Notifications" onChange={vi.fn()} />);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
    expect(screen.getByText("Notifications")).toBeInTheDocument();
  });

  it("reflects the checked prop", () => {
    render(<ToggleSwitchCatto checked readOnly />);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("calls onChange when toggled", () => {
    const onChange = vi.fn();
    render(<ToggleSwitchCatto onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("uses themed (orange/gray) track colors by default", () => {
    const { container } = render(<ToggleSwitchCatto onChange={vi.fn()} />);
    const track = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(track.className).toContain("peer-checked:bg-theme-secondary");
    expect(track.className).toContain("bg-gray-200");
    // No status colors by default.
    expect(track.className).not.toContain("peer-checked:bg-green-500");
  });

  it("uses green-on / red-off when statusColors is set", () => {
    const { container } = render(
      <ToggleSwitchCatto statusColors onChange={vi.fn()} />
    );
    const track = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(track.className).toContain("bg-red-500"); // off = red
    expect(track.className).toContain("peer-checked:bg-green-500"); // on = green
    expect(track.className).not.toContain("peer-checked:bg-theme-secondary");
  });

  it("applies size classes", () => {
    const { container } = render(
      <ToggleSwitchCatto size="lg" onChange={vi.fn()} />
    );
    const track = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(track.className).toContain("h-7");
    expect(track.className).toContain("w-14");
  });

  it("disables the input and dims the wrapper when disabled", () => {
    const { container } = render(
      <ToggleSwitchCatto disabled label="Off" onChange={vi.fn()} />
    );
    expect(screen.getByRole("checkbox")).toBeDisabled();
    expect((container.firstChild as HTMLElement).className).toContain(
      "cursor-not-allowed"
    );
  });

  it("forwards the ref to the input (React Hook Form friendly)", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<ToggleSwitchCatto ref={ref} name="is_active" onChange={vi.fn()} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.name).toBe("is_active");
  });
});
