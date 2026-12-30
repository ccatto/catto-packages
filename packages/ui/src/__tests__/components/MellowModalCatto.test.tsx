// @ccatto/ui - MellowModalCatto Tests
import { afterEach, describe, expect, it, vi } from "vitest";
import MellowModalCatto from "../../components/Modal/MellowModalCatto";
import SearchableSelectCatto from "../../components/SearchableSelect/SearchableSelectCatto";
import { fireEvent, render, screen } from "../test-utils";

describe("MellowModalCatto", () => {
  describe("rendering", () => {
    it("renders when isOpen is true", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Modal content
        </MellowModalCatto>
      );

      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("Modal content")).toBeInTheDocument();
    });

    it("does not render when isOpen is false", () => {
      render(
        <MellowModalCatto isOpen={false} onClose={vi.fn()}>
          Modal content
        </MellowModalCatto>
      );

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders title when provided", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} title="Modal Title">
          Content
        </MellowModalCatto>
      );

      expect(
        screen.getByRole("heading", { name: "Modal Title" })
      ).toBeInTheDocument();
    });

    it("renders children", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          <span data-testid="modal-content">Custom content</span>
        </MellowModalCatto>
      );

      expect(screen.getByTestId("modal-content")).toBeInTheDocument();
    });

    it("renders footer when provided", () => {
      render(
        <MellowModalCatto
          isOpen
          onClose={vi.fn()}
          footer={<span data-testid="modal-footer">Footer content</span>}
        >
          Content
        </MellowModalCatto>
      );

      expect(screen.getByTestId("modal-footer")).toBeInTheDocument();
    });
  });

  describe("close button", () => {
    it("shows close button by default", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      expect(
        screen.getByRole("button", { name: "Close modal" })
      ).toBeInTheDocument();
    });

    it("calls onClose when close button is clicked", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose}>
          Content
        </MellowModalCatto>
      );

      fireEvent.click(screen.getByRole("button", { name: "Close modal" }));

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("hides close button when showCloseButton is false", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} showCloseButton={false}>
          Content
        </MellowModalCatto>
      );

      expect(
        screen.queryByRole("button", { name: "Close modal" })
      ).not.toBeInTheDocument();
    });
  });

  describe("escape key", () => {
    it("closes on Escape key by default", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose}>
          Content
        </MellowModalCatto>
      );

      fireEvent.keyDown(document, { key: "Escape" });

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("does not close on Escape when closeOnEscape is false", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose} closeOnEscape={false}>
          Content
        </MellowModalCatto>
      );

      fireEvent.keyDown(document, { key: "Escape" });

      expect(handleClose).not.toHaveBeenCalled();
    });
  });

  describe("backdrop click", () => {
    const getOverlay = () =>
      document.body.querySelector(".fixed.inset-0.z-50") as HTMLElement;

    it("closes when the backdrop is pressed and released (by default)", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose}>
          Content
        </MellowModalCatto>
      );

      const overlay = getOverlay();
      fireEvent.mouseDown(overlay);
      fireEvent.mouseUp(overlay);

      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("does not close on backdrop press when closeOnOutsideClick is false", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto
          isOpen
          onClose={handleClose}
          closeOnOutsideClick={false}
        >
          Content
        </MellowModalCatto>
      );

      const overlay = getOverlay();
      fireEvent.mouseDown(overlay);
      fireEvent.mouseUp(overlay);

      expect(handleClose).not.toHaveBeenCalled();
    });

    it("does not close when a press starts inside the panel and releases on the backdrop (text selection)", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose}>
          <span data-testid="content">Content</span>
        </MellowModalCatto>
      );

      // Press begins inside the panel (e.g. selecting text)...
      fireEvent.mouseDown(screen.getByTestId("content"));
      // ...and the drag releases out on the backdrop.
      fireEvent.mouseUp(getOverlay());

      expect(handleClose).not.toHaveBeenCalled();
    });

    it("does not close when clicking inside modal", () => {
      const handleClose = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose}>
          <span data-testid="content">Content</span>
        </MellowModalCatto>
      );

      fireEvent.mouseDown(screen.getByTestId("content"));
      fireEvent.mouseUp(screen.getByTestId("content"));

      expect(handleClose).not.toHaveBeenCalled();
    });
  });

  describe("themes", () => {
    it("applies primary theme styles", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} theme="primary">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      // Uses semantic theme token
      expect(dialog.className).toContain("bg-theme-primary-subtle");
    });

    it("applies danger theme styles", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} theme="danger">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("bg-red-50");
    });

    it("applies success theme styles", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} theme="success">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("bg-green-50");
    });

    it("applies warning theme styles", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} theme="warning">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("bg-yellow-50");
    });

    it("applies neutral theme styles", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} theme="neutral">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      // Uses semantic theme token
      expect(dialog.className).toContain("bg-theme-surface");
    });

    it("applies branded theme styles", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} theme="branded">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      // Uses semantic theme token
      expect(dialog.className).toContain("bg-theme-surface");
    });
  });

  describe("sizes", () => {
    it("applies small size", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} size="sm">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-w-sm");
    });

    it("applies medium size by default", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-w-md");
    });

    it("applies large size", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} size="lg">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-w-lg");
    });

    it("applies xl size", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} size="xl">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-w-xl");
    });

    it("applies 2xl size", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} size="2xl">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-w-2xl");
    });

    it("applies full size", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} size="full">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-w-full");
    });
  });

  describe("position", () => {
    it("applies center position by default", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      const wrapper = document.body.querySelector(".fixed.inset-0.z-50");
      expect(wrapper?.className).toContain("items-center");
    });

    it("applies top position", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} position="top">
          Content
        </MellowModalCatto>
      );

      const wrapper = document.body.querySelector(".fixed.inset-0.z-50");
      expect(wrapper?.className).toContain("items-start");
    });

    it("applies bottom position", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} position="bottom">
          Content
        </MellowModalCatto>
      );

      const wrapper = document.body.querySelector(".fixed.inset-0.z-50");
      expect(wrapper?.className).toContain("items-end");
    });
  });

  describe("auto close", () => {
    it("auto-closes after specified time", async () => {
      vi.useFakeTimers();
      const handleClose = vi.fn();

      render(
        <MellowModalCatto isOpen onClose={handleClose} autoCloseTime={2}>
          Content
        </MellowModalCatto>
      );

      expect(handleClose).not.toHaveBeenCalled();

      vi.advanceTimersByTime(2000);

      expect(handleClose).toHaveBeenCalledTimes(1);

      vi.useRealTimers();
    });
  });

  describe("accessibility", () => {
    it("has role dialog", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("has aria-modal attribute", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    });

    it("has aria-labelledby when title provided", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} title="Test Title">
          Content
        </MellowModalCatto>
      );

      expect(screen.getByRole("dialog")).toHaveAttribute(
        "aria-labelledby",
        "modal-title"
      );
    });

    it("does not have aria-labelledby when no title", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-labelledby");
    });
  });

  describe("height constraint", () => {
    it("always applies max-h-[85vh] to prevent content blowout", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-h-[85vh]");
    });

    it("applies max-h-[85vh] even when scrollable is false", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} scrollable={false}>
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("max-h-[85vh]");
    });

    it("scrolls in an inner wrapper while the panel clips (rounded corners)", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );

      // The panel clips (so the scrollbar stays inside the rounded corners)...
      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("overflow-hidden");
      expect(dialog.className).toContain("rounded-lg");
      // ...and the inner wrapper owns the scroll.
      const scrollArea = dialog.querySelector(".overflow-y-auto");
      expect(scrollArea).toBeInTheDocument();
    });
  });

  describe("custom className", () => {
    it("merges custom className with default classes", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} className="my-custom-class">
          Content
        </MellowModalCatto>
      );

      const dialog = screen.getByRole("dialog");
      expect(dialog.className).toContain("my-custom-class");
    });
  });

  describe("padding", () => {
    // Padding lives on the inner scroll wrapper, not the (rounded) panel.
    const getScrollArea = () =>
      screen.getByRole("dialog").querySelector(".overflow-y-auto") as HTMLElement;

    it("uses p-6 by default", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()}>
          Content
        </MellowModalCatto>
      );
      expect(getScrollArea().className).toContain("p-6");
    });

    it("uses p-3 sm:p-6 when padding is compact", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} padding="compact">
          Content
        </MellowModalCatto>
      );
      const scrollArea = getScrollArea();
      expect(scrollArea.className).toContain("p-3");
      expect(scrollArea.className).toContain("sm:p-6");
    });

    it("uses p-0 when padding is none", () => {
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} padding="none">
          Content
        </MellowModalCatto>
      );
      const scrollArea = getScrollArea();
      expect(scrollArea.className).toContain("p-0");
      expect(scrollArea.className).not.toContain("p-6");
    });
  });

  describe("portaled select inside the modal", () => {
    it("stays open when a portaled SearchableSelect option is clicked", () => {
      const handleClose = vi.fn();
      const handleChange = vi.fn();
      render(
        <MellowModalCatto isOpen onClose={handleClose}>
          <SearchableSelectCatto
            options={[
              { value: "a", label: "Apple" },
              { value: "b", label: "Banana" },
            ]}
            value=""
            onChange={handleChange}
          />
        </MellowModalCatto>
      );

      // Open the select; its menu portals to document.body (role="listbox").
      fireEvent.pointerDown(screen.getByRole("textbox"));
      const option = screen.getByRole("option", { name: "Apple" });

      // React bubbles the portaled option's mouse events up to the modal overlay;
      // a press inside the listbox must be recognized as "inside" so the modal
      // does NOT close.
      fireEvent.mouseDown(option);
      fireEvent.mouseUp(option);
      expect(handleClose).not.toHaveBeenCalled();

      // Selection commits on pointerup (mouse/pen always select; touch swipe scrolls).
      fireEvent.pointerDown(option);
      fireEvent.pointerUp(option);
      expect(handleChange).toHaveBeenCalledWith("a");
      expect(handleClose).not.toHaveBeenCalled();
      // The modal is still open.
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
  });

  describe("iOS keyboard handling (visualViewport)", () => {
    const setVisualViewport = (
      vv: { height: number; offsetTop: number } | null
    ) => {
      Object.defineProperty(window, "visualViewport", {
        configurable: true,
        writable: true,
        value: vv
          ? {
              height: vv.height,
              offsetTop: vv.offsetTop,
              addEventListener: vi.fn(),
              removeEventListener: vi.fn(),
            }
          : undefined,
      });
    };

    afterEach(() => {
      setVisualViewport(null);
    });

    it("is inert when there is no visualViewport (SSR-safe / unsupported): no inline overlay or panel sizing", () => {
      setVisualViewport(null);
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} title="Edit">
          Body
        </MellowModalCatto>
      );
      const panel = screen.getByRole("dialog");
      const overlay = panel.parentElement as HTMLElement;
      // Keyboard-closed layout is unchanged: no inline height/top/maxHeight.
      expect(panel.style.maxHeight).toBe("");
      expect(overlay.style.height).toBe("");
      expect(overlay.style.top).toBe("");
    });

    it("does nothing when the gap is small (keyboard closed, just browser chrome)", () => {
      // 768 (jsdom innerHeight) - 700 = 68px gap, under the 120px threshold.
      setVisualViewport({ height: 700, offsetTop: 0 });
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} title="Edit">
          Body
        </MellowModalCatto>
      );
      const panel = screen.getByRole("dialog");
      expect(panel.style.maxHeight).toBe("");
    });

    it("anchors the overlay and caps the panel when the keyboard is open", () => {
      // 768 - 420 = 348px gap (> 120) => keyboard considered open.
      setVisualViewport({ height: 420, offsetTop: 10 });
      render(
        <MellowModalCatto isOpen onClose={vi.fn()} title="Edit">
          Body
        </MellowModalCatto>
      );
      const panel = screen.getByRole("dialog");
      const overlay = panel.parentElement as HTMLElement;
      // Overlay pinned to the visible viewport rect.
      expect(overlay.style.top).toBe("10px");
      expect(overlay.style.height).toBe("420px");
      expect(overlay.style.bottom).toBe("auto");
      // Overlay anchors to the top (items-start) instead of center.
      expect(overlay.className).toContain("items-start");
      // Panel capped to the area above the keyboard (height - 24).
      expect(panel.style.maxHeight).toBe("396px");
    });
  });
});
