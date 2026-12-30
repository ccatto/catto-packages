// @ccatto/ui - MellowModalCatto Component
"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LucideIcon, X } from "lucide-react";
import { DEFAULT_MODAL_LABELS, type ModalLabels } from "../../i18n/defaults";
import ButtonCatto from "../Button/ButtonCatto";
import LoadingCircleOrangeFancyCatto from "../Loading/LoadingCircleOrangeFancyCatto";

interface Theme {
  background: string;
  border: string;
  title: string;
  content: string;
  closeButton: string;
  overlay: string;
}

export type MellowModalThemeType =
  | "primary"
  | "danger"
  | "success"
  | "warning"
  | "neutral"
  | "midnightEmber"
  | "branded";

export type MellowModalSizeType =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl"
  | "6xl"
  | "7xl"
  | "full";

export type MellowModalPosition = "center" | "top" | "bottom";

const THEMES: Record<MellowModalThemeType, Theme> = {
  // Primary - uses theme primary color. Title uses the high-contrast text token
  // (not text-theme-primary) so it is never primary-on-primary-subtle (e.g.
  // blue-on-blue) — matching the danger/success/warning high-contrast pattern.
  primary: {
    background: "bg-theme-primary-subtle",
    border: "border-theme-primary",
    title: "text-theme-text",
    content: "text-theme-text",
    closeButton: "hover:bg-theme-primary-subtle",
    overlay: "bg-black/20 dark:bg-black/40",
  },
  // Status: danger - fixed red (consistent across themes)
  danger: {
    background: "bg-red-50 dark:bg-gray-800",
    border: "border-red-200 dark:border-red-700",
    title: "text-red-800 dark:text-red-200",
    content: "text-red-700 dark:text-red-300",
    closeButton: "hover:bg-red-100 dark:hover:bg-red-900/50",
    overlay: "bg-red-900/10 dark:bg-red-900/40",
  },
  // Status: success - fixed green (consistent across themes)
  success: {
    background: "bg-green-50 dark:bg-gray-800",
    border: "border-green-200 dark:border-green-700",
    title: "text-green-800 dark:text-green-200",
    content: "text-green-700 dark:text-green-300",
    closeButton: "hover:bg-green-100 dark:hover:bg-green-900/50",
    overlay: "bg-green-900/10 dark:bg-green-900/40",
  },
  // Status: warning - fixed yellow (consistent across themes)
  warning: {
    background: "bg-yellow-50 dark:bg-gray-800",
    border: "border-yellow-200 dark:border-yellow-600 border-8",
    title: "text-yellow-800 dark:text-yellow-200",
    content: "text-yellow-700 dark:text-yellow-300",
    closeButton: "hover:bg-yellow-100 dark:hover:bg-yellow-900/50",
    overlay: "bg-yellow-900/30 dark:bg-yellow-900/40",
  },
  // Neutral - surface colors
  neutral: {
    background: "bg-theme-surface",
    border: "border-theme-border",
    title: "text-theme-text",
    content: "text-theme-text-muted",
    closeButton: "hover:bg-theme-surface-secondary",
    overlay: "bg-gray-900/30",
  },
  // Special: midnightEmber - fixed styling
  midnightEmber: {
    overlay: `
    bg-blue-900/20 dark:bg-blue-900/40
  `,
    border: `
    border-blue-700 dark:border-orange-600
  `,
    background: `
    bg-blue-900 dark:bg-blue-950
  `,
    content: `
    text-orange-100 dark:text-orange-50
  `,
    title: `
    text-orange-200 dark:text-orange-100
  `,
    closeButton: `
    text-blue-400 dark:text-orange-400
    hover:text-blue-300 dark:hover:text-orange-300
    transition-colors duration-200 ease-in-out
  `,
  },
  // Branded - uses theme secondary/accent color
  branded: {
    background: "bg-theme-surface",
    border: "border-theme-secondary",
    title: "text-theme-text",
    content: "text-theme-text-muted",
    closeButton: "hover:bg-theme-secondary-subtle",
    overlay: "bg-gray-900/30",
  },
};

const SIZES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
  full: "max-w-full",
} as const;

// Focus ring colors per theme - explicit classes for Tailwind scanner
const FOCUS_RING_CLASSES: Record<MellowModalThemeType, string> = {
  primary: "focus:ring-theme-primary",
  danger: "focus:ring-red-500",
  success: "focus:ring-green-500",
  warning: "focus:ring-yellow-500",
  neutral: "focus:ring-theme-border-strong",
  midnightEmber: "focus:ring-theme-secondary",
  branded: "focus:ring-theme-secondary",
} as const;

// Fallback loading component
const LoadingFallback: React.FC<{ theme: MellowModalThemeType }> = () => {
  return (
    <div className="flex items-center justify-center p-8">
      <LoadingCircleOrangeFancyCatto />
    </div>
  );
};

/**
 * Tracks the iOS visual viewport (which shrinks when the on-screen keyboard
 * opens, unlike vh/dvh). Returns the visible height, its top offset, and whether
 * the keyboard is likely open, so a modal can anchor into the visible area above
 * the keyboard instead of being hidden behind it. SSR-safe: no-ops (returns the
 * zeroed state) when there is no window or no visualViewport support.
 */
function useVisualViewport(): {
  height: number;
  offsetTop: number;
  keyboardOpen: boolean;
} {
  const [state, setState] = useState({
    height: 0,
    offsetTop: 0,
    keyboardOpen: false,
  });
  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) {
      return;
    }
    const vv = window.visualViewport;
    const update = () => {
      setState({
        height: vv.height,
        offsetTop: vv.offsetTop,
        // A >120px gap between layout and visual viewport means the keyboard
        // (or other browser UI chrome) is taking space.
        keyboardOpen: window.innerHeight - vv.height > 120,
      });
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);
  return state;
}

interface IMellowModalContentCattoProps {
  title?: string | React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  icon?: LucideIcon;
  iconSize?: number;
  theme: MellowModalThemeType;
}

const MellowModalContentCatto: React.FC<IMellowModalContentCattoProps> = ({
  title,
  children,
  footer,
  icon: Icon,
  iconSize = 24,
  theme = "midnightEmber",
}) => {
  const currentTheme = THEMES[theme];

  return (
    <div className="flex items-start gap-4">
      {Icon && (
        <div className={`shrink-0 ${currentTheme.content}`}>
          <Icon
            size={iconSize}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:scale-110"
          />
        </div>
      )}

      <div className="min-w-0 flex-1">
        {title && (
          <div className="mb-4">
            <h2
              id="modal-title"
              className={`text-lg font-semibold ${currentTheme.title} line-clamp-2`}
            >
              {title}
            </h2>
          </div>
        )}

        <div className={`${currentTheme.content} prose prose-sm max-w-none`}>
          {children}
        </div>

        {footer && (
          <div className="mt-6 border-t border-theme-border pt-4">{footer}</div>
        )}
      </div>
    </div>
  );
};

export interface MellowModalCattoProps {
  /** Controls whether the modal is visible */
  isOpen: boolean;
  /** Callback when the modal should close */
  onClose: () => void;
  /** Modal title - can be string or React node */
  title?: string | React.ReactNode;
  /** Modal content */
  children: React.ReactNode;
  /** Optional footer content (e.g., action buttons) */
  footer?: React.ReactNode;
  /** Color theme for the modal */
  theme?: MellowModalThemeType;
  /** Size of the modal */
  size?: MellowModalSizeType;
  /** Auto-close after specified seconds */
  autoCloseTime?: number;
  /** Additional CSS classes */
  className?: string;
  /** Optional Lucide icon to display */
  icon?: LucideIcon;
  /** Size of the icon */
  iconSize?: number;
  /** Vertical position of the modal */
  position?: MellowModalPosition;
  /** Whether to show the close button */
  showCloseButton?: boolean;
  /** Whether pressing Escape closes the modal */
  closeOnEscape?: boolean;
  /** Whether clicking outside closes the modal */
  closeOnOutsideClick?: boolean;
  /** Whether to prevent body scroll when open */
  preventScroll?: boolean;
  /** Callback when close animation completes */
  onAnimationComplete?: () => void;
  /** Custom suspense fallback component */
  suspenseFallback?: React.ReactNode;
  /** i18n labels for translatable strings */
  labels?: ModalLabels;
  /** Whether modal content should scroll when it exceeds max height (default: false) */
  scrollable?: boolean;
  /**
   * Panel padding. `'default'` keeps the current `p-6`; `'compact'` uses
   * `p-3 sm:p-6` (less padding on mobile, unchanged on desktop) to reclaim
   * gutter space for wide `size="full"` content; `'none'` removes it so the
   * consumer manages its own padding. Default `'default'`.
   */
  padding?: "default" | "compact" | "none";
}

const MellowModalCatto: React.FC<MellowModalCattoProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  theme = "primary",
  size = "md",
  autoCloseTime,
  className = "",
  icon,
  iconSize = 24,
  position = "center",
  showCloseButton = true,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  preventScroll = true,
  onAnimationComplete,
  suspenseFallback,
  labels,
  scrollable = false,
  padding = "default",
}) => {
  // Merge provided labels with defaults
  const resolvedLabels = {
    ...DEFAULT_MODAL_LABELS,
    ...labels,
  };
  // Panel padding (opt-in). Default preserves the historical p-6.
  const paddingClass =
    padding === "compact" ? "p-3 sm:p-6" : padding === "none" ? "p-0" : "p-6";
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimating, setIsAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);
  // iOS keyboard handling: when the software keyboard is up, anchor the overlay
  // into the visible viewport and cap the panel height so title/field/buttons
  // stay above the keyboard. Inert on desktop + keyboard-closed (keyboardActive
  // is false), so that layout is unchanged.
  const viewport = useVisualViewport();

  // Track client-side mount so the portal only targets document.body on the
  // client (SSR-safe: document is undefined during server render).
  useEffect(() => {
    setMounted(true);
  }, []);
  const currentTheme = THEMES[theme];
  const sizeClass = SIZES[size];

  useEffect(() => {
    if (!closeOnEscape) {
      return;
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose, closeOnEscape]);

  useEffect(() => {
    if (!preventScroll) {
      return;
    }
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, preventScroll]);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsAnimating(true));
      });
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
        onAnimationComplete?.();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onAnimationComplete]);

  useEffect(() => {
    if (autoCloseTime && isOpen) {
      const timer = setTimeout(() => onClose(), autoCloseTime * 1000);
      return () => clearTimeout(timer);
    }
  }, [autoCloseTime, isOpen, onClose]);

  // Ref to the modal panel so backdrop-close can tell "inside" from "outside"
  // by containment (more robust than target === currentTarget).
  const panelRef = useRef<HTMLDivElement>(null);
  // Tracks whether the current pointer press began outside the panel, so a
  // text-selection drag that starts inside the modal and releases on the
  // backdrop does NOT dismiss it.
  const pressStartedOutsideRef = useRef(false);

  // A click counts as "inside the modal" if it's inside the panel OR inside a
  // portaled select menu owned by content in the modal. React synthetic events
  // bubble through the React tree, so a portaled listbox/combobox option (which
  // lives in document.body, outside the panel's DOM) still reaches these
  // handlers; `panelRef.contains` alone would mis-read it as a backdrop click
  // and close the modal. Detect it structurally via its ARIA role instead.
  const isInsideModalSurface = (target: EventTarget | null): boolean => {
    if (panelRef.current?.contains(target as Node)) {
      return true;
    }
    const el = target as Element | null;
    return Boolean(el?.closest?.('[role="listbox"],[role="combobox"]'));
  };

  const handleOverlayMouseDown = useCallback((e: React.MouseEvent) => {
    pressStartedOutsideRef.current = !isInsideModalSurface(e.target);
  }, []);

  const handleOverlayMouseUp = useCallback(
    (e: React.MouseEvent) => {
      // Close only when the press BOTH started and ended on the backdrop.
      if (
        closeOnOutsideClick &&
        pressStartedOutsideRef.current &&
        !isInsideModalSurface(e.target)
      ) {
        onClose();
      }
      pressStartedOutsideRef.current = false;
    },
    [closeOnOutsideClick, onClose]
  );

  if (!shouldRender) {
    return null;
  }

  const positionClasses = {
    center: "items-center",
    top: "items-start pt-16",
    bottom: "items-end pb-16",
  };

  // iOS keyboard: only when the keyboard is actually taking space. Everything
  // below is identical to the previous output when this is false.
  const keyboardActive = viewport.keyboardOpen && viewport.height > 0;

  // Anchor near the top of the visible area instead of the configured position,
  // so the top of the panel (title) is reachable above the keyboard.
  const outerLayout = keyboardActive ? "items-start" : positionClasses[position];

  // Pin the overlay to the visible-viewport rect (vh/dvh do not shrink for the
  // iOS keyboard, so fixed inset-0 would otherwise sit behind it).
  const outerStyle: React.CSSProperties | undefined = keyboardActive
    ? { top: viewport.offsetTop, height: viewport.height, bottom: "auto" }
    : undefined;

  // Cap the panel to the area above the keyboard; its inner wrapper already
  // scrolls (min-h-0 flex-1 overflow-y-auto). Inline maxHeight overrides the
  // Tailwind max-h-* class only while the keyboard is open.
  const panelStyle: React.CSSProperties | undefined = keyboardActive
    ? { maxHeight: viewport.height - 24 }
    : undefined;

  const overlay = (
    <div
      className={`fixed inset-0 z-50 flex justify-center p-4 transition-all duration-300 ${
        outerLayout
      } ${isAnimating ? "opacity-100" : "opacity-0"}`}
      style={outerStyle}
      onMouseDown={handleOverlayMouseDown}
      onMouseUp={handleOverlayMouseUp}
    >
      <div
        className={`bg-opacity-60 fixed inset-0 bg-slate-900 transition-opacity duration-300 ${
          currentTheme.overlay
        } ${isAnimating ? "opacity-100" : "opacity-0"}`}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className={`relative flex w-full flex-col ${sizeClass} ${
          currentTheme.background
        } ${
          currentTheme.border
        } rounded-lg border shadow-2xl shadow-gray-700 transition-all duration-300 ${
          isAnimating
            ? "translate-y-0 scale-100 opacity-100"
            : position === "bottom"
            ? "translate-y-4"
            : position === "top"
            ? "-translate-y-4"
            : "translate-y-4"
        } scale-95 opacity-0 ${
          size === "full" ? "max-h-[95vh]" : "max-h-[85vh]"
        } overflow-hidden ${theme === "midnightEmber" ? "surface-fixed-dark" : ""} ${className}`}
        style={panelStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "modal-title" : undefined}
      >
        {/* Close button lives on the panel (not the scroll area) so it never
            scrolls away, and the rounded corners are owned by this div. */}
        {showCloseButton && (
          <ButtonCatto
            onClick={onClose}
            variant="ghost"
            size="small"
            width="fit"
            leftIcon={<X className="h-5 w-5" />}
            className="absolute top-4 right-4 z-10 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400"
            aria-label={resolvedLabels.closeButton}
          />
        )}

        {/* Inner wrapper owns the scrolling + padding. Because the panel clips
            with overflow-hidden + border-radius, the vertical scrollbar stays
            inside the rounded shape, so all four corners stay rounded. */}
        <div className={`min-h-0 flex-1 overflow-y-auto ${paddingClass}`}>
          <Suspense
            fallback={suspenseFallback || <LoadingFallback theme={theme} />}
          >
            <MellowModalContentCatto
              title={title}
              icon={icon}
              iconSize={iconSize}
              theme={theme}
              footer={footer}
            >
              {children}
            </MellowModalContentCatto>
          </Suspense>
        </div>
      </div>
    </div>
  );

  // Portal the overlay to document.body so it escapes any ancestor with a
  // `transform`/`filter`/`perspective`, which would otherwise become the
  // containing block for our `position: fixed` and mis-position the modal.
  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(overlay, document.body);
};

export default MellowModalCatto;
