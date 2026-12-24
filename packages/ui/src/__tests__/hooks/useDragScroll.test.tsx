// @ccatto/ui - useDragScroll Tests
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import { useDragScroll, type UseDragScrollOptions } from "../../hooks/useDragScroll";
import { act, render } from "../test-utils";

// Test harness: a scroll container wired to the hook. jsdom doesn't implement
// scrolling, so we make scrollLeft/scrollTop writable on the node after render.
function Harness({ options }: { options?: UseDragScrollOptions }) {
  const ref = useRef<HTMLDivElement>(null);
  const { isDragging } = useDragScroll(ref, options);
  return (
    <div
      ref={ref}
      data-testid="scroller"
      data-dragging={isDragging ? "yes" : "no"}
      style={{ width: 100, height: 100, overflow: "auto" }}
    >
      <button type="button">Edit</button>
      <div style={{ width: 1000, height: 1000 }}>wide</div>
    </div>
  );
}

function makeScrollable(el: HTMLElement) {
  Object.defineProperty(el, "scrollLeft", {
    value: 0,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(el, "scrollTop", {
    value: 0,
    writable: true,
    configurable: true,
  });
}

function firePointer(
  target: EventTarget,
  type: string,
  props: Record<string, unknown> = {}
) {
  const ev = new Event(type, { bubbles: true, cancelable: true });
  Object.assign(ev, {
    pointerType: "mouse",
    button: 0,
    pointerId: 1,
    clientX: 0,
    clientY: 0,
    ...props,
  });
  // Wrap in act so the hook's isDragging state updates flush before assertions.
  act(() => {
    target.dispatchEvent(ev);
  });
  return ev;
}

describe("useDragScroll", () => {
  it("pans via scrollLeft/scrollTop on a mouse drag past the threshold", () => {
    const { getByTestId } = render(<Harness />);
    const el = getByTestId("scroller");
    makeScrollable(el);

    firePointer(el, "pointerdown", { clientX: 100, clientY: 100 });
    firePointer(el, "pointermove", { clientX: 60, clientY: 70 });

    // Dragging right-to-left (dx = -40) scrolls content left by 40, etc.
    expect(el.scrollLeft).toBe(40);
    expect(el.scrollTop).toBe(30);
    expect(el.getAttribute("data-dragging")).toBe("yes");

    firePointer(el, "pointerup", {});
    expect(el.getAttribute("data-dragging")).toBe("no");
  });

  it("does nothing for movement under the threshold (a plain click)", () => {
    const { getByTestId } = render(<Harness options={{ threshold: 5 }} />);
    const el = getByTestId("scroller");
    makeScrollable(el);

    firePointer(el, "pointerdown", { clientX: 100, clientY: 100 });
    firePointer(el, "pointermove", { clientX: 102, clientY: 101 });

    expect(el.scrollLeft).toBe(0);
    expect(el.getAttribute("data-dragging")).toBe("no");
  });

  it("ignores a press that starts on an interactive child (button)", () => {
    const { getByTestId, getByRole } = render(<Harness />);
    const el = getByTestId("scroller");
    makeScrollable(el);

    firePointer(getByRole("button"), "pointerdown", { clientX: 100, clientY: 100 });
    firePointer(el, "pointermove", { clientX: 40, clientY: 40 });

    expect(el.scrollLeft).toBe(0);
    expect(el.getAttribute("data-dragging")).toBe("no");
  });

  it("ignores touch pointers (mobile is untouched)", () => {
    const { getByTestId } = render(<Harness />);
    const el = getByTestId("scroller");
    makeScrollable(el);

    firePointer(el, "pointerdown", {
      pointerType: "touch",
      clientX: 100,
      clientY: 100,
    });
    firePointer(el, "pointermove", {
      pointerType: "touch",
      clientX: 40,
      clientY: 40,
    });

    expect(el.scrollLeft).toBe(0);
    expect(el.getAttribute("data-dragging")).toBe("no");
  });

  it("is a no-op when disabled", () => {
    const { getByTestId } = render(<Harness options={{ enabled: false }} />);
    const el = getByTestId("scroller");
    makeScrollable(el);

    firePointer(el, "pointerdown", { clientX: 100, clientY: 100 });
    firePointer(el, "pointermove", { clientX: 40, clientY: 40 });

    expect(el.scrollLeft).toBe(0);
    expect(el.getAttribute("data-dragging")).toBe("no");
  });

  it("respects axis: 'x' (no vertical pan)", () => {
    const { getByTestId } = render(<Harness options={{ axis: "x" }} />);
    const el = getByTestId("scroller");
    makeScrollable(el);

    firePointer(el, "pointerdown", { clientX: 100, clientY: 100 });
    firePointer(el, "pointermove", { clientX: 60, clientY: 60 });

    expect(el.scrollLeft).toBe(40);
    expect(el.scrollTop).toBe(0);
  });

  it("applies a grab cursor when enabled", () => {
    const { getByTestId } = render(<Harness />);
    const el = getByTestId("scroller");
    expect(el.style.cursor).toBe("grab");
  });
});
