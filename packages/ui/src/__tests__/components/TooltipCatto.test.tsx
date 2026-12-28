// @ccatto/ui - TooltipCatto Tests
// Portal-based tooltip: shown on hover/focus (after delay), rendered to
// document.body with position: fixed so it is never clipped by ancestors.
import { fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TooltipCatto from "../../components/Tooltip/TooltipCatto";
import { render, screen } from "../test-utils";

// The role="tooltip" element is the positioned outer div; its first child is the
// styled panel (variant/padding/maxWidth/arrow).
const panelOf = (tip: HTMLElement) => tip.firstElementChild as HTMLElement;

describe("TooltipCatto", () => {
  describe("rendering", () => {
    it("renders children", () => {
      render(
        <TooltipCatto content="Tooltip text">
          <button>Hover me</button>
        </TooltipCatto>
      );
      expect(
        screen.getByRole("button", { name: "Hover me" })
      ).toBeInTheDocument();
    });

    it("does not render the tooltip until hovered", () => {
      render(
        <TooltipCatto content="Tooltip text">
          <button>Hover</button>
        </TooltipCatto>
      );
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    it("shows on hover and hides on mouse leave", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip text" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      const wrapper = container.firstChild as HTMLElement;

      fireEvent.mouseEnter(wrapper);
      expect(await screen.findByRole("tooltip")).toBeInTheDocument();

      fireEvent.mouseLeave(wrapper);
      await waitFor(() =>
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      );
    });

    it("shows on focus and hides on blur", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip text" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      const wrapper = container.firstChild as HTMLElement;

      fireEvent.focus(wrapper);
      expect(await screen.findByRole("tooltip")).toBeInTheDocument();

      fireEvent.blur(wrapper);
      await waitFor(() =>
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      );
    });

    it("renders ReactNode content", async () => {
      const { container } = render(
        <TooltipCatto
          delay={0}
          content={<span data-testid="custom">Custom content</span>}
        >
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      expect(await screen.findByTestId("custom")).toBeInTheDocument();
    });
  });

  describe("portal", () => {
    it("portals the tooltip to document.body (escapes the trigger subtree)", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      const tip = await screen.findByRole("tooltip");

      expect(document.body.contains(tip)).toBe(true);
      expect(container.contains(tip)).toBe(false);
      expect(tip).toHaveStyle({ position: "fixed" });
    });
  });

  describe("positions", () => {
    const cases: Array<[TooltipPos, string]> = [
      ["top", "translate(-50%, -100%)"],
      ["bottom", "translate(-50%, 0)"],
      ["left", "translate(-100%, -50%)"],
      ["right", "translate(0, -50%)"],
    ];
    type TooltipPos = "top" | "bottom" | "left" | "right";

    it.each(cases)("position=%s uses transform %s", async (pos, transform) => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0} position={pos}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      const tip = await screen.findByRole("tooltip");
      expect(tip.style.transform).toBe(transform);
    });
  });

  describe("variants", () => {
    const cases: Array<["default" | "orange" | "navy" | "dark" | "light", string]> =
      [
        ["default", "bg-gray-800"],
        ["orange", "bg-theme-secondary"],
        ["navy", "bg-theme-primary"],
        ["dark", "bg-gray-900"],
        ["light", "bg-gray-50"],
      ];

    it.each(cases)("variant=%s applies %s", async (variant, cls) => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0} variant={variant}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      const tip = await screen.findByRole("tooltip");
      expect(panelOf(tip).className).toContain(cls);
    });
  });

  describe("options", () => {
    it("applies default and custom maxWidth to the panel", async () => {
      const { container, rerender } = render(
        <TooltipCatto content="Tooltip" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      expect(panelOf(await screen.findByRole("tooltip")).style.maxWidth).toBe(
        "220px"
      );

      rerender(
        <TooltipCatto content="Tooltip" delay={0} maxWidth="300px">
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      await waitFor(() =>
        expect(panelOf(screen.getByRole("tooltip")).style.maxWidth).toBe("300px")
      );
    });

    it("applies tooltipClassName to the panel", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0} tooltipClassName="my-tooltip">
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      expect(panelOf(await screen.findByRole("tooltip")).className).toContain(
        "my-tooltip"
      );
    });

    it("applies custom className to the wrapper", () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" className="my-wrapper">
          <button>Hover</button>
        </TooltipCatto>
      );
      expect(container.querySelector(".my-wrapper")).toBeInTheDocument();
    });

    it("waits for the delay before showing", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={300}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      // Not shown immediately (timer hasn't fired).
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
      // Shown after the delay elapses.
      expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    });
  });

  describe("hide on click", () => {
    it("hides when the trigger is clicked", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      const wrapper = container.firstChild as HTMLElement;

      fireEvent.mouseEnter(wrapper);
      expect(await screen.findByRole("tooltip")).toBeInTheDocument();

      fireEvent.click(wrapper);
      await waitFor(() =>
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      );
    });
  });

  describe("accessibility & structure", () => {
    it("has role tooltip and is pointer-events-none", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      const tip = await screen.findByRole("tooltip");
      expect(tip.className).toContain("pointer-events-none");
    });

    it("renders an arrow element", async () => {
      const { container } = render(
        <TooltipCatto content="Tooltip" delay={0}>
          <button>Hover</button>
        </TooltipCatto>
      );
      fireEvent.mouseEnter(container.firstChild as HTMLElement);
      const tip = await screen.findByRole("tooltip");
      expect(tip.querySelector(".border-4")).toBeInTheDocument();
    });
  });

  describe("long-press (touch)", () => {
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const renderTip = (props = {}) =>
      render(
        <TooltipCatto content="Help" longPressDelay={40} {...props}>
          <button type="button">trigger</button>
        </TooltipCatto>
      );

    it("opens after a touch press-and-hold", async () => {
      const { container } = renderTip();
      const wrapper = container.firstChild as HTMLElement;
      fireEvent.pointerDown(wrapper, {
        pointerType: "touch",
        clientX: 5,
        clientY: 5,
      });
      expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    });

    it("hides on release (pointer up)", async () => {
      const { container } = renderTip();
      const wrapper = container.firstChild as HTMLElement;
      fireEvent.pointerDown(wrapper, {
        pointerType: "touch",
        clientX: 5,
        clientY: 5,
      });
      await screen.findByRole("tooltip");
      fireEvent.pointerUp(wrapper, { pointerType: "touch" });
      await waitFor(() =>
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
      );
    });

    it("cancels when the finger moves (scroll/drag, not a press)", async () => {
      const { container } = renderTip();
      const wrapper = container.firstChild as HTMLElement;
      fireEvent.pointerDown(wrapper, {
        pointerType: "touch",
        clientX: 5,
        clientY: 5,
      });
      fireEvent.pointerMove(wrapper, {
        pointerType: "touch",
        clientX: 60,
        clientY: 5,
      });
      await sleep(80);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    it("does not long-press for a mouse pointer (hover path only)", async () => {
      const { container } = renderTip();
      const wrapper = container.firstChild as HTMLElement;
      fireEvent.pointerDown(wrapper, {
        pointerType: "mouse",
        clientX: 5,
        clientY: 5,
      });
      await sleep(80);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    it("is disabled with touchTrigger='off'", async () => {
      const { container } = renderTip({ touchTrigger: "off" });
      const wrapper = container.firstChild as HTMLElement;
      fireEvent.pointerDown(wrapper, {
        pointerType: "touch",
        clientX: 5,
        clientY: 5,
      });
      await sleep(80);
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });
});
