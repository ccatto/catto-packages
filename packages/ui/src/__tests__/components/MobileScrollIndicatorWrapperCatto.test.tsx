// @ccatto/ui - MobileScrollIndicatorWrapperCatto Tests
import { describe, expect, it, vi } from "vitest";
import MobileScrollIndicatorWrapperCatto from "../../components/MobileScroll/MobileScrollIndicatorWrapperCatto";
import { render, screen } from "../test-utils";

describe("MobileScrollIndicatorWrapperCatto", () => {
  it("renders its children", () => {
    render(
      <MobileScrollIndicatorWrapperCatto>
        <div>scrollable content</div>
      </MobileScrollIndicatorWrapperCatto>
    );
    expect(screen.getByText("scrollable content")).toBeInTheDocument();
  });

  it("does not render a top scrollbar by default", () => {
    const { container } = render(
      <MobileScrollIndicatorWrapperCatto>
        <div>content</div>
      </MobileScrollIndicatorWrapperCatto>
    );
    expect(
      container.querySelector('[aria-hidden="true"]')
    ).not.toBeInTheDocument();
  });

  it("renders a synced top scrollbar when showTopScrollbar is set", () => {
    const { container } = render(
      <MobileScrollIndicatorWrapperCatto showTopScrollbar>
        <div>content</div>
      </MobileScrollIndicatorWrapperCatto>
    );
    const bar = container.querySelector('[aria-hidden="true"]');
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveClass("overflow-x-auto");
  });

  describe("arrow-key handling", () => {
    const fireArrowRight = (target: Element) => {
      const ev = new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        cancelable: true,
      });
      target.dispatchEvent(ev);
      return ev;
    };

    it("does NOT hijack arrow keys while a text input is focused (lets the caret move)", () => {
      const { container } = render(
        <MobileScrollIndicatorWrapperCatto>
          <input data-testid="field" defaultValue="hello world" />
        </MobileScrollIndicatorWrapperCatto>
      );
      // Avoid jsdom scrollBy errors if the guard were to fail.
      const box = container.querySelector(
        '[role="scrollbox"]'
      ) as HTMLElement;
      box.scrollBy = vi.fn();

      const input = screen.getByTestId("field");
      input.focus();
      const ev = fireArrowRight(input);

      // Guard: the arrow was not consumed, so the browser moves the caret.
      expect(ev.defaultPrevented).toBe(false);
      expect(box.scrollBy).not.toHaveBeenCalled();
    });

    it("still scrolls on arrow keys when focus is not in a field", () => {
      const { container } = render(
        <MobileScrollIndicatorWrapperCatto>
          <div>wide content</div>
        </MobileScrollIndicatorWrapperCatto>
      );
      const box = container.querySelector(
        '[role="scrollbox"]'
      ) as HTMLElement;
      box.scrollBy = vi.fn();

      const ev = fireArrowRight(document.body);

      expect(ev.defaultPrevented).toBe(true);
      expect(box.scrollBy).toHaveBeenCalledTimes(1);
    });
  });
});
