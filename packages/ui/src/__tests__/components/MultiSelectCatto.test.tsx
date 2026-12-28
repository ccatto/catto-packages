// @ccatto/ui - MultiSelectCatto Tests
import { describe, expect, it, vi } from "vitest";
import MultiSelectCatto from "../../components/MultiSelect/MultiSelectCatto";
import { fireEvent, render, screen } from "../test-utils";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Bravo" },
  { value: "c", label: "Charlie" },
];

function open() {
  // The trigger button shows the placeholder; click it to open.
  fireEvent.click(screen.getByText("Select..."));
}

function getOptionButtons() {
  return options.map((o) => screen.getByText(o.label).closest("button")!);
}

describe("MultiSelectCatto", () => {
  it("renders the placeholder and opens on click", () => {
    render(
      <MultiSelectCatto options={options} selectedValues={[]} onChange={vi.fn()} />
    );
    open();
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });

  describe("corner clipping", () => {
    it("rounds options (rounded-md) and insets the options list (p-1)", () => {
      const { container } = render(
        <MultiSelectCatto
          options={options}
          selectedValues={[]}
          onChange={vi.fn()}
        />
      );
      open();

      const optionButton = screen.getByText("Alpha").closest("button")!;
      expect(optionButton.className).toContain("rounded-md");

      // The scrollable options list wraps the option buttons and should be inset.
      const list = optionButton.parentElement!;
      expect(list.className).toContain("p-1");
      expect(container).toBeTruthy();
    });
  });

  describe("keyboard navigation", () => {
    it("ArrowDown/ArrowUp move focus between option buttons", () => {
      render(
        <MultiSelectCatto options={options} selectedValues={[]} onChange={vi.fn()} />
      );
      open();
      const [alpha, bravo, charlie] = getOptionButtons();

      // Non-searchable: first option is focused on open.
      expect(document.activeElement).toBe(alpha);

      fireEvent.keyDown(alpha, { key: "ArrowDown" });
      expect(document.activeElement).toBe(bravo);

      fireEvent.keyDown(bravo, { key: "ArrowDown" });
      expect(document.activeElement).toBe(charlie);

      // Clamped at the end.
      fireEvent.keyDown(charlie, { key: "ArrowDown" });
      expect(document.activeElement).toBe(charlie);

      fireEvent.keyDown(charlie, { key: "ArrowUp" });
      expect(document.activeElement).toBe(bravo);
    });

    it("Home/End jump to the first/last option", () => {
      render(
        <MultiSelectCatto options={options} selectedValues={[]} onChange={vi.fn()} />
      );
      open();
      const [alpha, , charlie] = getOptionButtons();

      fireEvent.keyDown(alpha, { key: "End" });
      expect(document.activeElement).toBe(charlie);

      fireEvent.keyDown(charlie, { key: "Home" });
      expect(document.activeElement).toBe(alpha);
    });

    it("Enter/Space on a focused option toggles selection (menu stays open)", () => {
      const onChange = vi.fn();
      render(
        <MultiSelectCatto
          options={options}
          selectedValues={[]}
          onChange={onChange}
        />
      );
      open();
      const [alpha] = getOptionButtons();

      // Native <button> fires click on Enter/Space; simulate the resulting click.
      fireEvent.click(alpha);
      expect(onChange).toHaveBeenCalledWith(["a"]);
      // Multi-select keeps the menu open after a toggle.
      expect(screen.getByText("Bravo")).toBeInTheDocument();
    });

    it("Escape closes the dropdown", () => {
      render(
        <MultiSelectCatto options={options} selectedValues={[]} onChange={vi.fn()} />
      );
      open();
      expect(screen.getByText("Alpha")).toBeInTheDocument();

      fireEvent.keyDown(document, { key: "Escape" });
      expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
    });
  });

  describe("touch / pointer (drawer-safe)", () => {
    it("toggles an option on a touch pointerDown", () => {
      const onChange = vi.fn();
      render(
        <MultiSelectCatto options={options} selectedValues={[]} onChange={onChange} />
      );
      open();
      const alpha = screen.getByText("Alpha").closest("button")!;
      fireEvent.pointerDown(alpha, { pointerType: "touch" });
      expect(onChange).toHaveBeenCalledWith(["a"]);
    });

    it("ignores a mouse pointerDown (mouse keeps using click, no double-toggle)", () => {
      const onChange = vi.fn();
      render(
        <MultiSelectCatto options={options} selectedValues={[]} onChange={onChange} />
      );
      open();
      const alpha = screen.getByText("Alpha").closest("button")!;
      fireEvent.pointerDown(alpha, { pointerType: "mouse" });
      expect(onChange).not.toHaveBeenCalled();
      // The click path still toggles for mouse.
      fireEvent.click(alpha);
      expect(onChange).toHaveBeenCalledWith(["a"]);
    });
  });
});
