// @ccatto/ui - TopScrollbarCatto Tests
import { describe, expect, it } from "vitest";
import TopScrollbarCatto from "../../components/TopScrollbar/TopScrollbarCatto";
import { render, screen } from "../test-utils";

// jsdom does not compute real scrollWidth/clientWidth, so the "hasOverflow"
// visibility can't be exercised here; these assert structure + props.
describe("TopScrollbarCatto", () => {
  it("renders its children", () => {
    render(
      <TopScrollbarCatto>
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    expect(screen.getByText("wide content")).toBeInTheDocument();
  });

  it("renders a top scrollbar element (aria-hidden) by default", () => {
    const { container } = render(
      <TopScrollbarCatto>
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    const bar = container.querySelector('[aria-hidden="true"]');
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveClass("overflow-x-auto");
  });

  it("collapses the bar (no pointer events) when showTopScrollbar is false", () => {
    const { container } = render(
      <TopScrollbarCatto showTopScrollbar={false}>
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    const bar = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(bar).toHaveClass("h-0");
    expect(bar).toHaveClass("pointer-events-none");
  });

  it("applies sticky classes when stickyTop is set", () => {
    const { container } = render(
      <TopScrollbarCatto stickyTop>
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    const bar = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(bar).toHaveClass("sticky");
    expect(bar).toHaveClass("top-0");
  });

  it("passes through contentClassName to the scroll region", () => {
    const { container } = render(
      <TopScrollbarCatto contentClassName="my-content">
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    expect(container.querySelector(".my-content")).toBeInTheDocument();
  });

  it("does not make the content grabbable by default", () => {
    const { container } = render(
      <TopScrollbarCatto contentClassName="my-content">
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    const content = container.querySelector(".my-content") as HTMLElement;
    expect(content.style.cursor).toBe("");
  });

  it("makes the content grabbable when dragToPan is set", () => {
    const { container } = render(
      <TopScrollbarCatto dragToPan contentClassName="my-content">
        <div>wide content</div>
      </TopScrollbarCatto>
    );
    const content = container.querySelector(".my-content") as HTMLElement;
    expect(content.style.cursor).toBe("grab");
  });
});
