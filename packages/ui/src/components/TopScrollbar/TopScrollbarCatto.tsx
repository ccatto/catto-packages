// @ccatto/ui - TopScrollbarCatto Component
"use client";

import { useRef } from "react";
import { cn } from "../../utils";
import { useDragScroll } from "../../hooks/useDragScroll";
import { useSyncedTopScrollbar } from "./useSyncedTopScrollbar";

export interface TopScrollbarCattoProps {
  /** The wide content that scrolls horizontally. */
  children: React.ReactNode;
  /**
   * Show a synced horizontal scrollbar above the content so users don't have to
   * scroll to the bottom of tall content to reach the native bottom scrollbar.
   * On by default; automatically hidden when the content doesn't overflow.
   */
  showTopScrollbar?: boolean;
  /**
   * Keep the top scrollbar pinned to the top while the surrounding container
   * scrolls vertically (useful inside tall modals). Default false.
   */
  stickyTop?: boolean;
  /** Classes for the outer wrapper. */
  className?: string;
  /** Classes for the scrollable content region. */
  contentClassName?: string;
  /** Classes for the top scrollbar element. */
  barClassName?: string;
  /**
   * Allow click-and-hold dragging to pan the content with the mouse (desktop
   * only; touch is untouched). Off by default.
   */
  dragToPan?: boolean;
}

/**
 * TopScrollbarCatto - wraps wide content and renders a thin horizontal scrollbar
 * at the TOP whose position mirrors the content's own horizontal scroll (both
 * ways). The bar simply mirrors the content element's scrollLeft/scrollWidth, so
 * it stays correct even when the content is zoomed/transformed.
 *
 * @example
 * ```tsx
 * <TopScrollbarCatto stickyTop>
 *   <WideThing />
 * </TopScrollbarCatto>
 * ```
 */
const TopScrollbarCatto: React.FC<TopScrollbarCattoProps> = ({
  children,
  showTopScrollbar = true,
  stickyTop = false,
  className,
  contentClassName,
  barClassName,
  dragToPan = false,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);

  const { hasOverflow } = useSyncedTopScrollbar({
    contentRef,
    barRef,
    spacerRef,
    enabled: showTopScrollbar,
  });

  // Optional desktop click-and-hold panning of the content region.
  useDragScroll(contentRef, { enabled: dragToPan });

  // Only reveal the bar when it would actually do something.
  const showBar = showTopScrollbar && hasOverflow;

  return (
    <div className={cn("w-full", className)}>
      {/* Synced top scrollbar. Always mounted (so refs/measurement work) but
          collapsed to zero height when there's nothing to scroll. */}
      <div
        ref={barRef}
        aria-hidden="true"
        className={cn(
          "overflow-x-auto overflow-y-hidden",
          "scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent dark:scrollbar-thumb-gray-600",
          stickyTop && "sticky top-0 z-20 bg-theme-surface",
          showBar ? "h-3" : "h-0 pointer-events-none",
          barClassName
        )}
        style={{ scrollbarWidth: showBar ? "auto" : "none" }}
      >
        <div ref={spacerRef} className="h-px" />
      </div>

      {/* The actual horizontally-scrollable content. */}
      <div ref={contentRef} className={cn("overflow-x-auto", contentClassName)}>
        {children}
      </div>
    </div>
  );
};

export default TopScrollbarCatto;
