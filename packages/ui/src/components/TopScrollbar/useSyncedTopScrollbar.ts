// @ccatto/ui - useSyncedTopScrollbar
"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export interface UseSyncedTopScrollbarArgs {
  /** The horizontally-scrolling content element to mirror. */
  contentRef: RefObject<HTMLElement | null>;
  /** The top scrollbar element (overflow-x: auto) that mirrors the content. */
  barRef: RefObject<HTMLElement | null>;
  /** Inner spacer whose width is kept equal to the content's scrollWidth. */
  spacerRef: RefObject<HTMLElement | null>;
  /** When false the hook is inert (listeners/observers are not attached). */
  enabled?: boolean;
}

/**
 * Keeps a thin top scrollbar in sync with a horizontally-scrolling content
 * element: mirrors scrollLeft bidirectionally and sizes the top bar's spacer to
 * the content's scrollWidth (so the bar's native scrollbar matches the content).
 * Returns whether the content currently overflows horizontally, so the caller
 * can hide the bar when it would do nothing.
 *
 * The sync avoids a feedback loop by only writing the other element's scrollLeft
 * when it actually differs (a no-op write fires no scroll event).
 */
export function useSyncedTopScrollbar({
  contentRef,
  barRef,
  spacerRef,
  enabled = true,
}: UseSyncedTopScrollbarArgs): { hasOverflow: boolean } {
  const [hasOverflow, setHasOverflow] = useState(false);
  // Keep the latest value handy so consumers can gate rendering without it going
  // stale between renders.
  const hasOverflowRef = useRef(false);

  useEffect(() => {
    const content = contentRef.current;
    const bar = barRef.current;
    const spacer = spacerRef.current;
    if (!enabled || !content || !bar || !spacer) {
      return;
    }

    const measure = () => {
      spacer.style.width = `${content.scrollWidth}px`;
      const next = content.scrollWidth > content.clientWidth + 1;
      if (next !== hasOverflowRef.current) {
        hasOverflowRef.current = next;
        setHasOverflow(next);
      }
    };

    const onContentScroll = () => {
      if (bar.scrollLeft !== content.scrollLeft) {
        bar.scrollLeft = content.scrollLeft;
      }
    };
    const onBarScroll = () => {
      if (content.scrollLeft !== bar.scrollLeft) {
        content.scrollLeft = bar.scrollLeft;
      }
    };

    const observer = new ResizeObserver(() => measure());
    observer.observe(content);
    if (content.firstElementChild) {
      observer.observe(content.firstElementChild);
    }

    content.addEventListener("scroll", onContentScroll, { passive: true });
    bar.addEventListener("scroll", onBarScroll, { passive: true });
    window.addEventListener("resize", measure);

    measure();

    return () => {
      observer.disconnect();
      content.removeEventListener("scroll", onContentScroll);
      bar.removeEventListener("scroll", onBarScroll);
      window.removeEventListener("resize", measure);
    };
  }, [contentRef, barRef, spacerRef, enabled]);

  return { hasOverflow };
}
