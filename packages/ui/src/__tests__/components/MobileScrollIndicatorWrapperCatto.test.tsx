// @ccatto/ui - MobileScrollIndicatorWrapperCatto Tests
import { describe, expect, it } from "vitest";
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
});
