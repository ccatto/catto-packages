// @ccatto/ui - useDragScroll Hook
// Click-and-hold-to-pan a native scroll container with the mouse (Figma/Miro
// style "grab" panning). Drives the element's native scrollLeft/scrollTop, so it
// composes with native scrollbars, synced top-scrollbars, snap, and scrollIntoView.
//
// Desktop-only by design: it only engages for mouse (and pen) pointers, never
// touch, so a mobile swipe/snap experience is left completely untouched.
"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export interface UseDragScrollOptions {
  /** Enable the behavior. Pass `!isMobile` for desktop-only. Default `true`. */
  enabled?: boolean;
  /** Which axes the drag can pan. Default `"both"` (the container's overflow decides what actually moves). */
  axis?: "x" | "y" | "both";
  /** Pixels of movement before a drag starts (so plain clicks pass through). Default `5`. */
  threshold?: number;
  /** Apply a grab / grabbing cursor to the element. Default `true`. */
  cursor?: boolean;
}

// Clicking these (or anything inside them) should behave as a click, never a pan.
const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, label, [role="button"], [contenteditable], [data-no-drag]';

/**
 * useDragScroll - make a scroll container pannable by click-dragging with the mouse.
 *
 * Attach the returned behavior to an existing scroll element by passing its ref.
 * The hook wires pointer listeners to `ref.current` and pans by setting native
 * `scrollLeft`/`scrollTop`, so synced scrollbars and `scrollIntoView` keep working.
 *
 * @example
 * ```tsx
 * const ref = useRef<HTMLDivElement>(null);
 * const { isDragging } = useDragScroll(ref, { enabled: !isMobile });
 * return <div ref={ref} className="overflow-auto">...</div>;
 * ```
 */
export function useDragScroll(
  ref: RefObject<HTMLElement | null>,
  options: UseDragScrollOptions = {}
): { isDragging: boolean } {
  const { enabled = true, axis = "both", threshold = 5, cursor = true } = options;
  const [isDragging, setIsDragging] = useState(false);

  // Keep the latest flags in a ref so the effect doesn't re-bind on every render.
  const stateRef = useRef({ axis, threshold, cursor });
  stateRef.current = { axis, threshold, cursor };

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const prevCursor = el.style.cursor;
    const prevUserSelect = el.style.userSelect;
    if (stateRef.current.cursor) el.style.cursor = "grab";

    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    let pointerId: number | null = null;
    let armed = false; // pressed, waiting to cross the threshold
    let dragging = false;

    const panX = () =>
      stateRef.current.axis === "x" || stateRef.current.axis === "both";
    const panY = () =>
      stateRef.current.axis === "y" || stateRef.current.axis === "both";

    const beginDrag = () => {
      dragging = true;
      setIsDragging(true);
      if (pointerId !== null) {
        try {
          el.setPointerCapture(pointerId);
        } catch {
          // ignore: capture is best-effort
        }
      }
      if (stateRef.current.cursor) el.style.cursor = "grabbing";
      el.style.userSelect = "none";
    };

    const endDrag = () => {
      if (pointerId !== null) {
        try {
          el.releasePointerCapture(pointerId);
        } catch {
          // ignore
        }
      }
      pointerId = null;
      armed = false;
      el.style.userSelect = prevUserSelect;
      if (stateRef.current.cursor) el.style.cursor = "grab";
      if (dragging) {
        dragging = false;
        setIsDragging(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      // Desktop only: ignore touch. Primary button only.
      if (e.pointerType === "touch" || e.button !== 0) return;
      const target = e.target as Element | null;
      if (target?.closest(INTERACTIVE_SELECTOR)) return;

      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startLeft = el.scrollLeft;
      startTop = el.scrollTop;
      armed = true;
      dragging = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!armed || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!dragging) {
        if (Math.hypot(dx, dy) < stateRef.current.threshold) return;
        beginDrag();
      }

      if (panX()) el.scrollLeft = startLeft - dx;
      if (panY()) el.scrollTop = startTop - dy;
      e.preventDefault();
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      endDrag();
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerEnd);
    el.addEventListener("pointercancel", onPointerEnd);
    el.addEventListener("lostpointercapture", onPointerEnd);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerEnd);
      el.removeEventListener("pointercancel", onPointerEnd);
      el.removeEventListener("lostpointercapture", onPointerEnd);
      el.style.cursor = prevCursor;
      el.style.userSelect = prevUserSelect;
    };
  }, [ref, enabled]);

  return { isDragging };
}
