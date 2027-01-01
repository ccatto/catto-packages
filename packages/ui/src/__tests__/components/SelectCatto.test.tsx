// @ccatto/ui - SelectCatto Tests
import { describe, expect, it, vi } from "vitest";
import SelectCatto from "../../components/Select/SelectCatto";
import { fireEvent, render, screen } from "../test-utils";

const mockOptions = [
  { value: "option1", label: "Option 1" },
  { value: "option2", label: "Option 2" },
  { value: "option3", label: "Option 3" },
];

describe("SelectCatto", () => {
  describe("rendering", () => {
    it("renders with placeholder", () => {
      render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          placeholder="Select an item"
        />
      );

      expect(screen.getByText("Select an item")).toBeInTheDocument();
    });

    it("renders label when provided", () => {
      render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          label="Choose Option"
        />
      );

      expect(screen.getByText("Choose Option")).toBeInTheDocument();
    });

    it("shows selected value", () => {
      render(
        <SelectCatto options={mockOptions} value="option2" onChange={vi.fn()} />
      );

      expect(screen.getByText("Option 2")).toBeInTheDocument();
    });
  });

  describe("dropdown", () => {
    it("opens dropdown on click", () => {
      render(<SelectCatto options={mockOptions} value="" onChange={vi.fn()} />);

      fireEvent.pointerDown(screen.getByText("Select an option"));

      expect(screen.getByRole("listbox")).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Option 1" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Option 2" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Option 3" })
      ).toBeInTheDocument();
    });

    it("closes dropdown when clicking outside", () => {
      render(
        <div>
          <span data-testid="outside">Outside</span>
          <SelectCatto options={mockOptions} value="" onChange={vi.fn()} />
        </div>
      );

      // Open dropdown
      fireEvent.pointerDown(screen.getByText("Select an option"));
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      // Click outside
      fireEvent.mouseDown(screen.getByTestId("outside"));

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("closes dropdown after selecting option", () => {
      render(<SelectCatto options={mockOptions} value="" onChange={vi.fn()} />);

      // Open dropdown
      fireEvent.pointerDown(screen.getByText("Select an option"));

      // Select option (pointerup commits; pointerdown only arms it)
      const opt = screen.getByRole("option", { name: "Option 1" });
      fireEvent.pointerDown(opt);
      fireEvent.pointerUp(opt);

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("does NOT auto-select-first when the opening click's pointerup lands on an option", () => {
      // Regression: the same click that OPENS the menu (pointerdown on the
      // trigger) must not have its pointerup auto-select the first option, which
      // would flash the menu open then closed selecting e.g. "Option 1".
      const handleChange = vi.fn();
      render(
        <SelectCatto options={mockOptions} value="" onChange={handleChange} />
      );

      // Opening click: pointerdown on the trigger opens the menu.
      fireEvent.pointerDown(screen.getByText("Select an option"));
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      // The opening click's pointerup lands on the first option WITHOUT a
      // preceding pointerdown on that option (it fired on the trigger).
      fireEvent.pointerUp(screen.getByRole("option", { name: "Option 1" }));

      // No selection, and the menu stays open.
      expect(handleChange).not.toHaveBeenCalled();
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      // A real click on an option (pointerdown + pointerup) still selects.
      const opt = screen.getByRole("option", { name: "Option 2" });
      fireEvent.pointerDown(opt);
      fireEvent.pointerUp(opt);
      expect(handleChange).toHaveBeenCalledWith("option2");
    });
  });

  describe("selection", () => {
    it("calls onChange when option is selected", () => {
      const handleChange = vi.fn();
      render(
        <SelectCatto options={mockOptions} value="" onChange={handleChange} />
      );

      // Open dropdown
      fireEvent.pointerDown(screen.getByText("Select an option"));

      // Select option (pointerup commits; pointerdown only arms it)
      const opt = screen.getByRole("option", { name: "Option 2" });
      fireEvent.pointerDown(opt);
      fireEvent.pointerUp(opt);

      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange).toHaveBeenCalledWith("option2");
    });

    it("shows checkmark on selected option", () => {
      render(
        <SelectCatto options={mockOptions} value="option1" onChange={vi.fn()} />
      );

      // Open dropdown
      fireEvent.pointerDown(screen.getByText("Option 1"));

      // The selected option should have a Check icon (SVG)
      const selectedOption = screen.getByRole("option", { name: "Option 1" });
      const checkIcon = selectedOption.querySelector("svg");
      expect(checkIcon).toBeInTheDocument();
    });

    it("sets aria-selected on selected option", () => {
      render(
        <SelectCatto options={mockOptions} value="option2" onChange={vi.fn()} />
      );

      // Open dropdown
      fireEvent.pointerDown(screen.getByText("Option 2"));

      const selectedOption = screen.getByRole("option", { name: "Option 2" });
      expect(selectedOption).toHaveAttribute("aria-selected", "true");

      const unselectedOption = screen.getByRole("option", { name: "Option 1" });
      expect(unselectedOption).toHaveAttribute("aria-selected", "false");
    });
  });

  describe("auto-select single option", () => {
    it("auto-selects when only one option exists", () => {
      const handleChange = vi.fn();
      const singleOption = [{ value: "only", label: "Only Option" }];

      render(
        <SelectCatto options={singleOption} value="" onChange={handleChange} />
      );

      expect(handleChange).toHaveBeenCalledWith("only");
    });

    it("does not auto-select when value already exists", () => {
      const handleChange = vi.fn();
      const singleOption = [{ value: "only", label: "Only Option" }];

      render(
        <SelectCatto
          options={singleOption}
          value="only"
          onChange={handleChange}
        />
      );

      expect(handleChange).not.toHaveBeenCalled();
    });
  });

  describe("disabled state", () => {
    it("does not open dropdown when disabled", () => {
      render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          disabled
        />
      );

      fireEvent.pointerDown(screen.getByText("Select an option"));

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("applies disabled styling", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          disabled
        />
      );

      const selectButton = container.querySelector(".opacity-50");
      expect(selectButton).toBeInTheDocument();
    });
  });

  describe("error state", () => {
    it("shows error message when error provided", () => {
      render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          error="Please select an option"
        />
      );

      expect(screen.getByText("Please select an option")).toBeInTheDocument();
    });

    it("applies error styling when error exists", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          error="Error"
        />
      );

      const selectButton = container.querySelector(".border-red-500");
      expect(selectButton).toBeInTheDocument();
    });
  });

  describe("sizes", () => {
    it("applies small size styles", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          size="sm"
        />
      );

      const selectButton = container.querySelector(".text-sm");
      expect(selectButton).toBeInTheDocument();
    });

    it("applies medium size styles by default", () => {
      const { container } = render(
        <SelectCatto options={mockOptions} value="" onChange={vi.fn()} />
      );

      const selectButton = container.querySelector(".px-4");
      expect(selectButton).toBeInTheDocument();
    });

    it("applies large size styles", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          size="lg"
        />
      );

      const selectButton = container.querySelector(".text-lg");
      expect(selectButton).toBeInTheDocument();
    });
  });

  describe("variants", () => {
    it("applies default variant styles", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          variant="default"
          theme="dark"
        />
      );

      // Uses explicit Tailwind colors
      const selectButton = container.querySelector(".bg-theme-surface");
      expect(selectButton).toBeInTheDocument();
    });

    it("applies primary variant styles", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          variant="primary"
          theme="dark"
        />
      );

      // Uses explicit Tailwind colors
      const selectButton = container.querySelector(".text-theme-primary");
      expect(selectButton).toBeInTheDocument();
    });

    it("applies outline variant styles", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          variant="outline"
          theme="dark"
        />
      );

      const selectButton = container.querySelector(".border-2");
      expect(selectButton).toBeInTheDocument();
    });
  });

  describe("width", () => {
    it("applies full width by default", () => {
      const { container } = render(
        <SelectCatto options={mockOptions} value="" onChange={vi.fn()} />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toContain("w-full");
    });

    it("applies custom width", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          width="md"
        />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toContain("w-48");
    });
  });

  describe("accessibility", () => {
    it("has aria-expanded attribute", () => {
      const { container } = render(
        <SelectCatto options={mockOptions} value="" onChange={vi.fn()} />
      );

      const trigger = container.querySelector("[aria-expanded]");
      expect(trigger).toHaveAttribute("aria-expanded", "false");

      fireEvent.pointerDown(screen.getByText("Select an option"));

      expect(trigger).toHaveAttribute("aria-expanded", "true");
    });

    it("has aria-haspopup attribute", () => {
      const { container } = render(
        <SelectCatto options={mockOptions} value="" onChange={vi.fn()} />
      );

      const trigger = container.querySelector("[aria-haspopup]");
      expect(trigger).toHaveAttribute("aria-haspopup", "listbox");
    });
  });

  describe("custom className", () => {
    it("merges custom className", () => {
      const { container } = render(
        <SelectCatto
          options={mockOptions}
          value=""
          onChange={vi.fn()}
          className="my-custom-class"
        />
      );

      const selectWrapper = container.querySelector(".my-custom-class");
      expect(selectWrapper).toBeInTheDocument();
    });
  });

  describe("typeahead keyboard navigation", () => {
    const stateOptions = [
      { value: "al", label: "Alabama" },
      { value: "ak", label: "Alaska" },
      { value: "fl", label: "Florida" },
      { value: "ga", label: "Georgia" },
      { value: "ne", label: "Nebraska" },
      { value: "nv", label: "Nevada" },
      { value: "ny", label: "New York" },
    ];

    it("opens dropdown and jumps to matching option when letter pressed while closed", () => {
      render(
        <SelectCatto
          options={stateOptions}
          value=""
          onChange={vi.fn()}
          placeholder="Select a state"
        />
      );

      const trigger = screen.getByRole("combobox");
      trigger.focus();

      // Press "f" while closed
      fireEvent.keyDown(trigger, { key: "f" });

      // Dropdown should open
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    it("jumps to first matching option when letter pressed while open", () => {
      render(
        <SelectCatto
          options={stateOptions}
          value=""
          onChange={vi.fn()}
          placeholder="Select a state"
        />
      );

      const trigger = screen.getByRole("combobox");

      // Open dropdown
      fireEvent.pointerDown(trigger);
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      // Press "n" — should focus Nebraska (first N option)
      fireEvent.keyDown(trigger, { key: "n" });

      const nebraskaOption = screen.getByRole("option", { name: "Nebraska" });
      expect(document.activeElement).toBe(nebraskaOption);
    });

    it("cycles through same-letter options on repeated key press", async () => {
      render(
        <SelectCatto
          options={stateOptions}
          value=""
          onChange={vi.fn()}
          placeholder="Select a state"
        />
      );

      const trigger = screen.getByRole("combobox");

      // Open dropdown
      fireEvent.pointerDown(trigger);

      // Press "n" — should focus Nebraska
      fireEvent.keyDown(trigger, { key: "n" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Nebraska" })
      );

      // Press "n" again — should cycle to Nevada
      fireEvent.keyDown(trigger, { key: "n" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Nevada" })
      );

      // Press "n" again — should cycle to New York
      fireEvent.keyDown(trigger, { key: "n" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "New York" })
      );

      // Press "n" again — should wrap back to Nebraska
      fireEvent.keyDown(trigger, { key: "n" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Nebraska" })
      );
    });

    it("does multi-character prefix search when different letters typed quickly", () => {
      render(
        <SelectCatto
          options={stateOptions}
          value=""
          onChange={vi.fn()}
          placeholder="Select a state"
        />
      );

      const trigger = screen.getByRole("combobox");

      // Open dropdown
      fireEvent.pointerDown(trigger);

      // Type "ne" quickly — should match "Nebraska" (not "Nevada")
      fireEvent.keyDown(trigger, { key: "n" });
      fireEvent.keyDown(trigger, { key: "e" });

      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Nebraska" })
      );
    });

    it("selects focused option with Enter after typeahead", () => {
      const handleChange = vi.fn();
      render(
        <SelectCatto
          options={stateOptions}
          value=""
          onChange={handleChange}
          placeholder="Select a state"
        />
      );

      const trigger = screen.getByRole("combobox");

      // Open dropdown
      fireEvent.pointerDown(trigger);

      // Type "f" to jump to Florida
      fireEvent.keyDown(trigger, { key: "f" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Florida" })
      );

      // Press Enter on the focused Florida option
      fireEvent.keyDown(trigger, { key: "Enter" });

      expect(handleChange).toHaveBeenCalledWith("fl");
    });

    it('cycles through "a" options: Alabama → Alaska → wrap', () => {
      render(
        <SelectCatto
          options={stateOptions}
          value=""
          onChange={vi.fn()}
          placeholder="Select a state"
        />
      );

      const trigger = screen.getByRole("combobox");

      // Open dropdown
      fireEvent.pointerDown(trigger);

      // Press "a" — Alabama
      fireEvent.keyDown(trigger, { key: "a" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Alabama" })
      );

      // Press "a" again — Alaska
      fireEvent.keyDown(trigger, { key: "a" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Alaska" })
      );

      // Press "a" again — wraps back to Alabama
      fireEvent.keyDown(trigger, { key: "a" });
      expect(document.activeElement).toBe(
        screen.getByRole("option", { name: "Alabama" })
      );
    });
  });

  describe("option arrow-key navigation", () => {
    const fourOptions = [
      { value: "o1", label: "One" },
      { value: "o2", label: "Two" },
      { value: "o3", label: "Three" },
      { value: "o4", label: "Four" },
    ];

    const openAndGetOptions = () => {
      render(<SelectCatto options={fourOptions} value="" onChange={vi.fn()} />);
      fireEvent.pointerDown(screen.getByText("Select an option"));
      return fourOptions.map((o) =>
        screen.getByRole("option", { name: o.label })
      );
    };

    it("steps forward through options with ArrowDown (not stuck on the first)", () => {
      const options = openAndGetOptions();
      // Trigger's ArrowDown opens + focuses the first option.
      fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
      expect(document.activeElement).toBe(options[0]);

      // Each subsequent ArrowDown (on the focused option) steps to the next.
      fireEvent.keyDown(options[0], { key: "ArrowDown" });
      expect(document.activeElement).toBe(options[1]);

      fireEvent.keyDown(options[1], { key: "ArrowDown" });
      expect(document.activeElement).toBe(options[2]);

      fireEvent.keyDown(options[2], { key: "ArrowDown" });
      expect(document.activeElement).toBe(options[3]);
    });

    it("clamps ArrowDown at the last option", () => {
      const options = openAndGetOptions();
      fireEvent.keyDown(options[3], { key: "ArrowDown" });
      expect(document.activeElement).toBe(options[3]);
    });

    it("steps backward with ArrowUp and clamps at the first", () => {
      const options = openAndGetOptions();
      fireEvent.keyDown(options[2], { key: "ArrowUp" });
      expect(document.activeElement).toBe(options[1]);

      fireEvent.keyDown(options[1], { key: "ArrowUp" });
      expect(document.activeElement).toBe(options[0]);

      // At the top, ArrowUp stays on the first option.
      fireEvent.keyDown(options[0], { key: "ArrowUp" });
      expect(document.activeElement).toBe(options[0]);
    });

    it("Home focuses the first option and End focuses the last", () => {
      const options = openAndGetOptions();
      fireEvent.keyDown(options[2], { key: "End" });
      expect(document.activeElement).toBe(options[3]);

      fireEvent.keyDown(options[3], { key: "Home" });
      expect(document.activeElement).toBe(options[0]);
    });
  });

  describe("corner clipping", () => {
    it("insets the menu (p-1) and rounds options (rounded-md) so top/bottom corners are not clipped", () => {
      render(<SelectCatto options={mockOptions} value="" onChange={vi.fn()} />);
      fireEvent.pointerDown(screen.getByText("Select an option"));

      const listbox = screen.getByRole("listbox");
      expect(listbox).toHaveClass("p-1");

      const firstOption = screen.getByRole("option", { name: "Option 1" });
      expect(firstOption.className).toContain("rounded-md");
    });
  });

  describe("touch / pointer (drawer-safe)", () => {
    // Trigger opens on pointerdown (works on touch in a drawer where a click can be
    // swallowed); an option commits on pointerUP so mouse clicks always work and a
    // touch *swipe* can scroll the list instead of selecting.
    it("opens and selects an option by tap (touch, no move)", () => {
      const onChange = vi.fn();
      render(<SelectCatto options={mockOptions} value="" onChange={onChange} />);

      fireEvent.pointerDown(screen.getByText("Select an option"), {
        pointerType: "touch",
      });
      expect(screen.getByRole("listbox")).toBeInTheDocument();

      const opt = screen.getByRole("option", { name: "Option 3" });
      fireEvent.pointerDown(opt, { pointerType: "touch", clientX: 10, clientY: 10 });
      fireEvent.pointerUp(opt, { pointerType: "touch", clientX: 10, clientY: 10 });
      expect(onChange).toHaveBeenCalledWith("option3");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("mouse click selects an option", () => {
      const onChange = vi.fn();
      render(<SelectCatto options={mockOptions} value="" onChange={onChange} />);
      fireEvent.pointerDown(screen.getByText("Select an option"));
      const opt = screen.getByRole("option", { name: "Option 1" });
      fireEvent.pointerDown(opt, { pointerType: "mouse" });
      fireEvent.pointerUp(opt, { pointerType: "mouse" });
      expect(onChange).toHaveBeenCalledWith("option1");
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });

    it("a touch swipe (move > 8px) scrolls instead of selecting", () => {
      const onChange = vi.fn();
      render(<SelectCatto options={mockOptions} value="" onChange={onChange} />);
      fireEvent.pointerDown(screen.getByText("Select an option"), {
        pointerType: "touch",
      });
      const opt = screen.getByRole("option", { name: "Option 2" });
      fireEvent.pointerDown(opt, { pointerType: "touch", clientX: 20, clientY: 20 });
      fireEvent.pointerMove(opt, { pointerType: "touch", clientX: 20, clientY: 60 });
      fireEvent.pointerUp(opt, { pointerType: "touch", clientX: 20, clientY: 60 });
      expect(onChange).not.toHaveBeenCalled();
      // A mouse move does NOT block selection (guard is touch-only).
      const opt2 = screen.getByRole("option", { name: "Option 2" });
      fireEvent.pointerDown(opt2, { pointerType: "mouse", clientX: 20, clientY: 20 });
      fireEvent.pointerMove(opt2, { pointerType: "mouse", clientX: 20, clientY: 60 });
      fireEvent.pointerUp(opt2, { pointerType: "mouse", clientX: 20, clientY: 60 });
      expect(onChange).toHaveBeenCalledWith("option2");
    });
  });

  describe("invalid props degrade instead of crashing", () => {
    it("renders with an out-of-range theme/variant/size and does NOT throw", () => {
      // JS callers bypass the strict TS types; a bogus theme like "dusk" must
      // fall back to the default style, never throw an undefined map lookup that
      // white-screens the consuming app.
      const bogus = { theme: "dusk", variant: "bogus", size: "xxl" } as Record<
        string,
        unknown
      >;
      expect(() =>
        render(
          <SelectCatto
            options={mockOptions}
            value=""
            onChange={vi.fn()}
            {...bogus}
          />
        )
      ).not.toThrow();

      // The trigger renders, and opening the menu (which builds dropdown-item
      // styles via the same maps) also does not throw.
      const trigger = screen.getByRole("combobox");
      expect(trigger).toBeInTheDocument();
      fireEvent.pointerDown(trigger);
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });
  });
});
