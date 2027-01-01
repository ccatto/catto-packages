// @ccatto/ui - TooltipCatto Component
"use client";

import React, {
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../../utils";

export type TooltipPosition = "top" | "bottom" | "left" | "right";
export type TooltipVariant = "default" | "orange" | "navy" | "dark" | "light";

export interface TooltipCattoProps {
  /** The content to show in the tooltip */
  content: ReactNode;
  /** The element that triggers the tooltip on hover */
  children: ReactNode;
  /** Position of the tooltip relative to the trigger */
  position?: TooltipPosition;
  /** Color variant of the tooltip */
  variant?: TooltipVariant;
  /** Additional class names for the wrapper */
  className?: string;
  /** Additional class names for the tooltip content */
  tooltipClassName?: string;
  /** Delay before showing tooltip (ms) */
  delay?: number;
  /** Maximum width of tooltip */
  maxWidth?: string;
  /** Extra offset/spacing from the trigger element (in pixels) */
  offset?: number;
  /**
   * How the tooltip opens on touch devices (no hover). `"longPress"` (default,
   * matching Material UI's touch behavior) shows it after a press-and-hold and
   * hides on release; the trigger suppresses the iOS selection/callout and the
   * press cancels on scroll/drag, so native gestures elsewhere are untouched. Set
   * `"off"` to keep a tooltip inert on touch. Desktop hover/focus is unchanged.
   */
  touchTrigger?: "longPress" | "off";
  /** Press-and-hold duration (ms) before a long-press opens the tooltip. Default 450. */
  longPressDelay?: number;
  /** Fire a short haptic (navigator.vibrate) when a long-press opens. Default false. */
  longPressHaptic?: boolean;
}

const TOOLTIP_BASE_OFFSET_PX = 8;

// Variant-specific background and text colors
const variantClasses: Record<TooltipVariant, string> = {
  default: "bg-gray-800 text-gray-50 dark:bg-gray-700 dark:text-gray-100",
  orange: "bg-theme-secondary text-theme-on-secondary",
  navy: "bg-theme-primary text-theme-on-primary",
  dark: "bg-gray-900 text-gray-50",
  light: "bg-gray-50 text-gray-900 border border-gray-200",
};

// Centering transform per position (keeps the panel anchored to the trigger
// without needing to measure the tooltip's own size).
const transformByPosition: Record<TooltipPosition, string> = {
  top: "translate(-50%, -100%)",
  bottom: "translate(-50%, 0)",
  left: "translate(-100%, -50%)",
  right: "translate(0, -50%)",
};

// Arrow colors per variant and position
const getArrowClasses = (pos: TooltipPosition, v: TooltipVariant): string => {
  const baseArrow: Record<TooltipPosition, string> = {
    top: "top-full left-1/2 -translate-x-1/2 border-x-transparent border-b-transparent",
    bottom:
      "bottom-full left-1/2 -translate-x-1/2 border-x-transparent border-t-transparent",
    left: "left-full top-1/2 -translate-y-1/2 border-y-transparent border-r-transparent",
    right:
      "right-full top-1/2 -translate-y-1/2 border-y-transparent border-l-transparent",
  };

  const arrowColors: Record<TooltipVariant, Record<TooltipPosition, string>> = {
    default: {
      top: "border-t-gray-800 dark:border-t-gray-700",
      bottom: "border-b-gray-800 dark:border-b-gray-700",
      left: "border-l-gray-800 dark:border-l-gray-700",
      right: "border-r-gray-800 dark:border-r-gray-700",
    },
    orange: {
      top: "border-t-theme-secondary",
      bottom: "border-b-theme-secondary",
      left: "border-l-theme-secondary",
      right: "border-r-theme-secondary",
    },
    navy: {
      top: "border-t-theme-primary",
      bottom: "border-b-theme-primary",
      left: "border-l-theme-primary",
      right: "border-r-theme-primary",
    },
    dark: {
      top: "border-t-gray-900",
      bottom: "border-b-gray-900",
      left: "border-l-gray-900",
      right: "border-r-gray-900",
    },
    light: {
      top: "border-t-gray-50",
      bottom: "border-b-gray-50",
      left: "border-l-gray-50",
      right: "border-r-gray-50",
    },
  };

  // Runtime safety: an out-of-range variant (JS callers bypass the TS types)
  // would make arrowColors[v] undefined and the [pos] read throw. Fall back to
  // the default variant; cn() ignores any undefined position entry.
  const colorsForVariant = arrowColors[v] ?? arrowColors.default;
  return cn(baseArrow[pos], colorsForVariant[pos]);
};

/**
 * TooltipCatto - hover/focus tooltip rendered through a portal to document.body.
 *
 * Portaling (position: fixed from the trigger's rect) means the tooltip is never
 * clipped by an ancestor's `overflow: hidden/auto` (nav bars, cards, tables). It
 * repositions on scroll/resize while open and is SSR-safe. The public API is
 * unchanged from the previous CSS-only version.
 */
const TooltipCatto = ({
  content,
  children,
  position = "top",
  variant = "default",
  className,
  tooltipClassName,
  delay = 200,
  maxWidth = "220px",
  offset = 0,
  touchTrigger = "longPress",
  longPressDelay = 450,
  longPressHaptic = false,
}: TooltipCattoProps) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Long-press (touch) state: timer + the press start point for move-cancel.
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressStart = useRef<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  // SSR-safe mount gate + timer cleanup.
  useEffect(() => {
    setMounted(true);
    return () => {
      if (showTimer.current) {
        clearTimeout(showTimer.current);
      }
      if (pressTimer.current) {
        clearTimeout(pressTimer.current);
      }
    };
  }, []);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) {
      return;
    }
    const r = el.getBoundingClientRect();
    const gap = TOOLTIP_BASE_OFFSET_PX + offset;
    switch (position) {
      case "top":
        setCoords({ top: r.top - gap, left: r.left + r.width / 2 });
        break;
      case "bottom":
        setCoords({ top: r.bottom + gap, left: r.left + r.width / 2 });
        break;
      case "left":
        setCoords({ top: r.top + r.height / 2, left: r.left - gap });
        break;
      case "right":
        setCoords({ top: r.top + r.height / 2, left: r.right + gap });
        break;
    }
  }, [position, offset]);

  const show = useCallback(() => {
    if (showTimer.current) {
      clearTimeout(showTimer.current);
    }
    showTimer.current = setTimeout(() => {
      updatePosition();
      setOpen(true);
    }, delay);
  }, [delay, updatePosition]);

  const hide = useCallback(() => {
    if (showTimer.current) {
      clearTimeout(showTimer.current);
    }
    setOpen(false);
    setVisible(false);
  }, []);

  // ----- Long-press (touch) trigger -----
  const cancelLongPress = useCallback(() => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    pressStart.current = null;
  }, []);

  // Start the hold timer on touch/pen (never mouse — mouse uses hover/focus).
  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (touchTrigger === "off" || e.pointerType === "mouse") {
        return;
      }
      pressStart.current = { x: e.clientX, y: e.clientY };
      if (pressTimer.current) {
        clearTimeout(pressTimer.current);
      }
      pressTimer.current = setTimeout(() => {
        updatePosition();
        setOpen(true);
        if (longPressHaptic && typeof navigator !== "undefined") {
          navigator.vibrate?.(10);
        }
      }, longPressDelay);
    },
    [touchTrigger, longPressDelay, longPressHaptic, updatePosition]
  );

  // Movement beyond a small threshold means it's a scroll/drag, not a press.
  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const start = pressStart.current;
      if (!start || !pressTimer.current) {
        return;
      }
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) {
        cancelLongPress();
      }
    },
    [cancelLongPress]
  );

  // Release / cancel: press-and-hold to peek, release to dismiss.
  const handlePointerEnd = useCallback(() => {
    if (touchTrigger === "off") {
      return;
    }
    cancelLongPress();
    hide();
  }, [touchTrigger, cancelLongPress, hide]);

  // Fade/scale in on the frame after mount.
  useEffect(() => {
    if (!open) {
      return;
    }
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, [open]);

  // Keep the tooltip anchored to the trigger while open.
  useEffect(() => {
    if (!open) {
      return;
    }
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  const panel = (
    <div
      role="tooltip"
      className="pointer-events-none"
      style={{
        position: "fixed",
        top: coords.top,
        left: coords.left,
        transform: transformByPosition[position],
        zIndex: 2000,
      }}
    >
      <div
        className={cn(
          "relative whitespace-normal px-3 py-2 text-sm font-medium",
          "rounded-lg shadow-xl shadow-black/25 dark:shadow-black/40",
          "transition-all duration-200",
          visible ? "opacity-100 scale-100" : "opacity-0 scale-95",
          variantClasses[variant],
          tooltipClassName
        )}
        style={{ maxWidth }}
      >
        {content}
        {/* Arrow */}
        <div
          className={cn(
            "absolute w-0 h-0 border-4",
            getArrowClasses(position, variant)
          )}
        />
      </div>
    </div>
  );

  return (
    <div
      ref={triggerRef}
      className={cn(
        "inline-block",
        // On touch, a hold shouldn't start iOS text-selection / the callout menu.
        touchTrigger === "longPress" &&
          "select-none [-webkit-touch-callout:none]",
        className
      )}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      // Hide on click (e.g. link navigation); re-shows on next hover.
      onClick={hide}
      // Touch long-press (no-ops for mouse / when touchTrigger="off").
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      {children}

      {mounted &&
        open &&
        typeof document !== "undefined" &&
        createPortal(panel, document.body)}
    </div>
  );
};

export default TooltipCatto;
