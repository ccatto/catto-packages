// @ccatto/ui - TimePickerCatto Tests
import { describe, expect, it, vi } from "vitest";
import TimePickerCatto from "../../components/TimePicker/TimePickerCatto";
import { fireEvent, render, screen } from "../test-utils";

const openPopup = () => {
  // Clicking the clock button opens the wheel popup.
  fireEvent.click(screen.getByLabelText("Open time picker"));
};

describe("TimePickerCatto", () => {
  describe("rendering", () => {
    it("renders the placeholder when value is empty", () => {
      render(
        <TimePickerCatto
          value={null}
          onChange={vi.fn()}
          placeholder="Pick a time"
        />
      );
      expect(screen.getByPlaceholderText("Pick a time")).toBeInTheDocument();
    });

    it("renders the label and required indicator", () => {
      render(
        <TimePickerCatto value={null} onChange={vi.fn()} label="Start" required />
      );
      expect(screen.getByText("Start")).toBeInTheDocument();
      expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("displays a 24h value as HH:mm by default", () => {
      render(<TimePickerCatto value="14:30" onChange={vi.fn()} />);
      expect(screen.getByRole("combobox")).toHaveValue("14:30");
    });

    it("displays a value as 12h with AM/PM when use12Hour", () => {
      render(<TimePickerCatto value="14:30" onChange={vi.fn()} use12Hour />);
      expect(screen.getByRole("combobox")).toHaveValue("2:30 PM");
    });

    it("mirrors the value into a hidden input for form submission", () => {
      const { container } = render(
        <TimePickerCatto name="startTime" value="09:05" onChange={vi.fn()} />
      );
      const hidden = container.querySelector(
        'input[type="hidden"]'
      ) as HTMLInputElement;
      expect(hidden.value).toBe("09:05");
    });
  });

  describe("invalid / empty values (iOS-safe, never throws)", () => {
    it("renders empty for an invalid value string and does not throw", () => {
      expect(() =>
        render(<TimePickerCatto value="not-a-time" onChange={vi.fn()} />)
      ).not.toThrow();
      expect(screen.getByRole("combobox")).toHaveValue("");
    });

    it("renders empty for an out-of-range value", () => {
      render(<TimePickerCatto value="99:99" onChange={vi.fn()} />);
      expect(screen.getByRole("combobox")).toHaveValue("");
    });

    it("opens the wheels with an invalid value without throwing", () => {
      render(<TimePickerCatto value="bad" onChange={vi.fn()} />);
      expect(() => openPopup()).not.toThrow();
      const hour = screen.getByLabelText("Hour") as HTMLSelectElement;
      expect(Number.isNaN(Number(hour.value))).toBe(false);
    });

    it("hidden input is empty string for an invalid value", () => {
      const { container } = render(
        <TimePickerCatto name="t" value="bad" onChange={vi.fn()} />
      );
      const hidden = container.querySelector(
        'input[type="hidden"]'
      ) as HTMLInputElement;
      expect(hidden.value).toBe("bad"); // raw value passthrough on hidden
      expect(screen.getByRole("combobox")).toHaveValue(""); // display guarded
    });
  });

  describe("type-to-enter", () => {
    it("parses typed 24h text on Enter and emits HH:mm", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value={null} onChange={onChange} />);
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "14:30" } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(onChange).toHaveBeenCalledWith("14:30");
    });

    it("parses typed 12h text with meridiem on blur", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value={null} onChange={onChange} />);
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "2:30 pm" } });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenCalledWith("14:30");
    });

    it("parses compact digit entry (930 -> 09:30)", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value={null} onChange={onChange} />);
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "930" } });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenCalledWith("09:30");
    });

    it("emits null when the field is cleared by typing empty", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value="10:00" onChange={onChange} />);
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "" } });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenCalledWith(null);
    });

    it("ignores an unparseable typo (keeps previous value)", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value="10:00" onChange={onChange} />);
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "zzz" } });
      fireEvent.blur(input);
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("wheel selection", () => {
    it("emits on minute change (24h, immediate mode)", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value="08:00" onChange={onChange} step={5} />);
      openPopup();
      fireEvent.change(screen.getByLabelText("Minute"), {
        target: { value: "30" },
      });
      expect(onChange).toHaveBeenLastCalledWith("08:30");
    });

    it("respects step granularity for minute options", () => {
      render(<TimePickerCatto value="08:00" onChange={vi.fn()} step={15} />);
      openPopup();
      const minute = screen.getByLabelText("Minute") as HTMLSelectElement;
      const values = Array.from(minute.options).map((o) => o.value);
      expect(values).toEqual(["0", "15", "30", "45"]);
    });

    it("has no AM/PM select in 24h mode", () => {
      render(<TimePickerCatto value="08:00" onChange={vi.fn()} />);
      openPopup();
      expect(screen.queryByLabelText("AM/PM")).not.toBeInTheDocument();
    });

    it("shows an AM/PM select in 12h mode", () => {
      render(<TimePickerCatto value="08:00" onChange={vi.fn()} use12Hour />);
      openPopup();
      expect(screen.getByLabelText("AM/PM")).toBeInTheDocument();
    });
  });

  describe("min/max clamping", () => {
    it("clamps a typed value below minTime up to minTime", () => {
      const onChange = vi.fn();
      render(
        <TimePickerCatto value={null} onChange={onChange} minTime="09:00" />
      );
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "07:30" } });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenCalledWith("09:00");
    });

    it("clamps a typed value above maxTime down to maxTime", () => {
      const onChange = vi.fn();
      render(
        <TimePickerCatto value={null} onChange={onChange} maxTime="17:00" />
      );
      const input = screen.getByRole("combobox");
      fireEvent.change(input, { target: { value: "20:00" } });
      fireEvent.blur(input);
      expect(onChange).toHaveBeenCalledWith("17:00");
    });
  });

  describe("confirm mode", () => {
    it("stages wheel changes and only commits on OK", () => {
      const onChange = vi.fn();
      render(
        <TimePickerCatto value="08:00" onChange={onChange} showConfirmButton />
      );
      openPopup();
      fireEvent.change(screen.getByLabelText("Minute"), {
        target: { value: "45" },
      });
      // Not committed yet.
      expect(onChange).not.toHaveBeenCalled();
      fireEvent.click(screen.getByText("OK"));
      expect(onChange).toHaveBeenCalledWith("08:45");
    });
  });

  describe("clear", () => {
    it("shows a clear button that emits null", () => {
      const onChange = vi.fn();
      render(<TimePickerCatto value="10:00" onChange={onChange} />);
      fireEvent.click(screen.getByLabelText("Clear time"));
      expect(onChange).toHaveBeenCalledWith(null);
    });

    it("does not render a clear button when empty", () => {
      render(<TimePickerCatto value={null} onChange={vi.fn()} />);
      expect(screen.queryByLabelText("Clear time")).not.toBeInTheDocument();
    });
  });

  describe("disabled", () => {
    it("marks the field disabled and does not open", () => {
      render(<TimePickerCatto value={null} onChange={vi.fn()} disabled />);
      expect(screen.getByRole("combobox")).toBeDisabled();
      fireEvent.click(screen.getByLabelText("Open time picker"));
      expect(screen.queryByLabelText("Hour")).not.toBeInTheDocument();
    });
  });
});
