// @ccatto/ui - LanguageSwitcherCatto Tests
import { describe, expect, it, vi } from "vitest";
import LanguageSwitcherCatto from "../../components/LanguageSwitcher/LanguageSwitcherCatto";
import { fireEvent, render, screen } from "../test-utils";

const languages = [
  { value: "en", label: "English", flag: "🇺🇸" },
  { value: "es", label: "Español", flag: "🇪🇸" },
  { value: "pt", label: "Português", flag: "🇧🇷" },
];

describe("LanguageSwitcherCatto", () => {
  it("renders the current language on the trigger", () => {
    render(
      <LanguageSwitcherCatto
        languages={languages}
        currentLanguage="en"
        onChange={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /select language/i })).toHaveTextContent(
      "English"
    );
  });

  it("does not render the dropdown panel until opened", () => {
    render(
      <LanguageSwitcherCatto
        languages={languages}
        currentLanguage="en"
        onChange={vi.fn()}
      />
    );
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("portals the open dropdown to document.body with all options", () => {
    render(
      <LanguageSwitcherCatto
        languages={languages}
        currentLanguage="en"
        onChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));

    const listbox = screen.getByRole("listbox");
    expect(listbox).toBeInTheDocument();
    // Portaled: the panel lives under document.body, not inside the trigger wrapper.
    expect(document.body.contains(listbox)).toBe(true);
    // The panel is fixed-positioned (portal escapes ancestor stacking/overflow).
    expect(listbox).toHaveStyle({ position: "fixed" });
    // All languages are present and reachable.
    languages.forEach((l) => {
      expect(screen.getByRole("option", { name: new RegExp(l.label) })).toBeInTheDocument();
    });
  });

  it("calls onChange and closes when an option is selected", () => {
    const onChange = vi.fn();
    render(
      <LanguageSwitcherCatto
        languages={languages}
        currentLanguage="en"
        onChange={onChange}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    fireEvent.click(screen.getByRole("option", { name: /Español/ }));

    expect(onChange).toHaveBeenCalledWith("es");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes on outside click", () => {
    render(
      <div>
        <LanguageSwitcherCatto
          languages={languages}
          currentLanguage="en"
          onChange={vi.fn()}
        />
        <button>Outside</button>
      </div>
    );
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByText("Outside"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("buttons variant renders inline radios (no portal/listbox)", () => {
    render(
      <LanguageSwitcherCatto
        languages={languages}
        currentLanguage="en"
        onChange={vi.fn()}
        variant="buttons"
      />
    );
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(languages.length);
  });
});
