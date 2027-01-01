"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Plus } from "lucide-react";
import { Z_INDEX } from "../../constants/z-index";
import type { SelectOption } from "../../types";
import { cn } from "../../utils";

export type SearchableSelectSize = "small" | "medium" | "large";
export type SearchableSelectWidth =
  | "auto"
  | "full"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl"
  | "5xl";
export type SearchableSelectVariant =
  | "outlined"
  | "filled"
  | "minimal"
  | "primary";
export type SearchableSelectTheme =
  | "light"
  | "sunset"
  | "ocean"
  | "forest"
  | "dusk";

export interface SearchableSelectCattoProps {
  /** Array of options to select from */
  options: SelectOption[];
  /** Currently selected value */
  value: string;
  /** Callback when selection changes */
  onChange: (value: string) => void;
  /** Callback when creating a new option */
  onCreateNew?: (searchText: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Text shown for create new option */
  createNewText?: string;
  /** Whether the select is disabled */
  disabled?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Label text */
  label?: string;
  /** Error message */
  error?: string;
  /** Size variant */
  size?: SearchableSelectSize;
  /** Color theme */
  theme?: SearchableSelectTheme;
  /** Width variant */
  width?: SearchableSelectWidth;
  /** Style variant */
  variant?: SearchableSelectVariant;
  /** Whether to allow creating new options */
  allowCreate?: boolean;
  /** Text shown when no options match search */
  noResultsText?: string;
}

// Theme classes for the component
const themeClasses: Record<SearchableSelectTheme, string> = {
  light: `
    bg-theme-surface
    border-theme-border
    text-theme-text
  `,
  sunset: `
    bg-theme-secondary-subtle
    border-theme-secondary
    text-theme-secondary
  `,
  ocean: `
    bg-theme-primary-subtle
    border-theme-primary
    text-theme-primary
  `,
  forest: `
    bg-green-50 dark:bg-green-900/30
    border-green-200 dark:border-green-700
    text-green-900 dark:text-green-100
  `,
  dusk: `
    bg-theme-surface
    border-theme-border
    text-theme-text
  `,
};

const SearchableSelectCatto = forwardRef<
  HTMLDivElement,
  SearchableSelectCattoProps
>(
  (
    {
      options,
      value,
      onChange,
      onCreateNew,
      placeholder = "Search or select an option",
      createNewText = "Create new",
      disabled = false,
      className = "",
      label,
      error,
      size = "medium",
      theme = "sunset",
      width = "full",
      variant = "outlined",
      allowCreate = false,
      noResultsText = "No options found",
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [filteredOptions, setFilteredOptions] =
      useState<SelectOption[]>(options);
    const internalContainerRef = useRef<HTMLDivElement | null>(null);
    const fieldRef = useRef<HTMLDivElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
    // Tap-vs-swipe tracking: on TOUCH a swipe scrolls the list (not select); mouse/
    // pen always select on release.
    const optPressRef = useRef<{ x: number; y: number; type: string } | null>(
      null
    );
    const optMovedRef = useRef(false);

    // Shared pointer handlers for option rows: commit on pointerUP so mouse/pen
    // clicks always work and a touch swipe can scroll the list. `onSelect` runs
    // only on a tap (or any mouse/pen release).
    const optionPointerProps = (onSelect: () => void) => ({
      onPointerDown: (e: ReactPointerEvent) => {
        e.stopPropagation();
        optPressRef.current = {
          x: e.clientX,
          y: e.clientY,
          type: e.pointerType,
        };
        optMovedRef.current = false;
      },
      onPointerMove: (e: ReactPointerEvent) => {
        const s = optPressRef.current;
        if (!s || s.type !== "touch") return;
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) {
          optMovedRef.current = true;
        }
      },
      onPointerUp: (e: ReactPointerEvent) => {
        e.stopPropagation();
        const s = optPressRef.current;
        optPressRef.current = null;
        // Ignore a pointerup with no matching option pointerdown: it is the tail
        // of the click/tap that opened the menu (pointerdown landed elsewhere,
        // then the menu rendered under the pointer), which would otherwise
        // auto-select the option under the cursor. A real option click fires the
        // option pointerdown first.
        if (!s) return;
        if (s.type === "touch" && optMovedRef.current) return;
        onSelect();
      },
      onPointerCancel: () => {
        optPressRef.current = null;
      },
    });

    // Portal state: the menu renders into document.body (position: fixed) so it
    // is never clipped by an ancestor's overflow (CardCatto, tab shells, etc.).
    const [mounted, setMounted] = useState(false);
    const [openUpward, setOpenUpward] = useState(false);
    const [coords, setCoords] = useState<{
      top: number;
      left: number;
      width: number;
    }>({ top: 0, left: 0, width: 0 });

    // SSR-safe mount gate for the portal.
    useEffect(() => {
      setMounted(true);
    }, []);

    // Position the menu from the field's rect, and decide up vs down using the
    // visualViewport (shrinks with the mobile keyboard) so the ~240px menu isn't
    // hidden. When opening upward, translateY(-100%) anchors the menu's bottom to
    // just above the field.
    const updatePosition = useCallback(() => {
      const el = fieldRef.current;
      if (!el) {
        return;
      }
      const rect = el.getBoundingClientRect();
      const DROPDOWN_MAX_PX = 240; // ~ max-h-60
      const GAP = 4;
      const vv = typeof window !== "undefined" ? window.visualViewport : null;
      const viewportH =
        vv?.height ?? (typeof window !== "undefined" ? window.innerHeight : 0);
      const spaceBelow = viewportH - rect.bottom;
      const spaceAbove = rect.top;
      const up = spaceBelow < DROPDOWN_MAX_PX && spaceAbove > spaceBelow;
      setOpenUpward(up);
      setCoords({
        top: up ? rect.top - GAP : rect.bottom + GAP,
        left: rect.left,
        width: rect.width,
      });
    }, []);

    // Combine forwarded ref with internal ref
    const handleContainerRef = (node: HTMLDivElement | null) => {
      internalContainerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    // Size variations
    const sizeClasses = {
      small: "h-8 text-sm",
      medium: "h-10 text-base",
      large: "h-12 text-lg",
    };

    const inputPaddingClasses = {
      small: "px-2 py-1",
      medium: "px-3 py-2",
      large: "px-4 py-3",
    };

    // Width styles
    const widthClasses = {
      auto: "w-auto",
      full: "w-full",
      xs: "w-20",
      sm: "w-32",
      md: "w-48",
      lg: "w-64",
      xl: "w-full md:w-96",
      "2xl": "md:w-[32rem] w-full",
      "3xl": "md:w-[48rem] w-full",
      "4xl": "md:w-[64rem] w-full",
      "5xl": "md:w-[80rem] w-full",
    };

    // Variant styles
    const variantClasses = {
      outlined: "border",
      filled: "border-0 border-b-2",
      minimal: "border-0",
      primary:
        "border-2 border-theme-primary bg-theme-primary-subtle text-theme-primary hover:bg-theme-primary-subtle",
    };

    // Selected option from options
    const selectedOption = options.find((option) => option.value === value);

    // Update filtered options when search text or options change
    useEffect(() => {
      if (!searchText) {
        setFilteredOptions(options);
      } else {
        const filtered = options.filter((option) =>
          option.label.toLowerCase().includes(searchText.toLowerCase())
        );
        setFilteredOptions(filtered);
      }
    }, [searchText, options]);

    // Reset search text when the dropdown is closed
    useEffect(() => {
      if (!isOpen) {
        setSearchText("");
      }
    }, [isOpen]);

    // Focus input when dropdown opens
    useEffect(() => {
      if (isOpen && inputRef.current) {
        inputRef.current.focus();
      }
    }, [isOpen]);

    // Position the portaled menu while open; keep it anchored on scroll/resize.
    useEffect(() => {
      if (!isOpen) {
        return;
      }
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
      return () => {
        window.removeEventListener("scroll", updatePosition, true);
        window.removeEventListener("resize", updatePosition);
      };
    }, [isOpen, updatePosition]);

    // Close on click outside the field AND the portaled menu.
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        const inField = internalContainerRef.current?.contains(target);
        const inMenu = menuRef.current?.contains(target);
        if (!inField && !inMenu) {
          setIsOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Handle key navigation within dropdown
    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        event.preventDefault();
      } else if (event.key === "ArrowDown" && isOpen) {
        event.preventDefault();
        const firstOption = optionRefs.current[0];
        firstOption?.focus();
      }
    };

    const handleOptionKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>,
      index: number
    ) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextOption = optionRefs.current[index + 1];
        if (nextOption) {
          nextOption.focus();
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (index === 0) {
          inputRef.current?.focus();
        } else {
          const prevOption = optionRefs.current[index - 1];
          if (prevOption) {
            prevOption.focus();
          }
        }
      } else if (event.key === "Home") {
        event.preventDefault();
        optionRefs.current[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        optionRefs.current[optionRefs.current.length - 1]?.focus();
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (index < filteredOptions.length) {
          onChange(filteredOptions[index].value);
          setIsOpen(false);
        } else if (allowCreate && onCreateNew && searchText) {
          onCreateNew(searchText);
          setIsOpen(false);
        }
      } else if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    // Get display label for the input field
    const getDisplayValue = () => {
      if (searchText && isOpen) {
        return searchText;
      }
      return selectedOption ? selectedOption.label : "";
    };

    // Handle click on the container
    const handleContainerClick = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
        if (!isOpen && inputRef.current) {
          inputRef.current.focus();
        }
      }
    };

    // Handle input change
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchText(e.target.value);
      if (!isOpen) {
        setIsOpen(true);
      }
    };

    // Get option classes
    const getOptionClasses = (isSelected: boolean) =>
      cn(
        inputPaddingClasses[size],
        // rounded-md so the highlight background never shows a square corner
        // against the menu's rounded, clipped container.
        "flex items-center justify-between cursor-pointer rounded-md",
        isSelected
          ? "bg-theme-primary-subtle text-theme-primary"
          : "hover:bg-theme-surface-secondary text-theme-text"
      );

    return (
      <div
        className={cn("relative", widthClasses[width], className)}
        ref={handleContainerRef}
      >
        {label && (
          <label
            className={cn(
              "block font-medium mb-1 text-theme-text",
              size === "small"
                ? "text-sm"
                : size === "large"
                ? "text-lg"
                : "text-base"
            )}
          >
            {label}
          </label>
        )}

        <div
          ref={fieldRef}
          className={cn(
            "flex items-center rounded-md transition-all duration-200",
            "focus-within:outline-none focus-within:ring-2",
            variantClasses[variant],
            sizeClasses[size],
            variant !== "primary" && themeClasses[theme],
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
            error && "border-red-500 ring-1 ring-red-500",
            isOpen && "ring-2 ring-theme-primary"
          )}
          // Pointerdown (not click) so it opens on touch inside a drawer /
          // overflow-scroll container, where touch-gesture handling can swallow
          // the click before it is synthesized.
          onPointerDown={handleContainerClick}
        >
          <input
            ref={inputRef}
            type="text"
            className={cn(
              "w-full bg-transparent outline-none",
              inputPaddingClasses[size],
              disabled && "cursor-not-allowed",
              "placeholder-theme-text-subtle"
            )}
            placeholder={placeholder}
            value={getDisplayValue()}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            autoComplete="off"
            // Stop propagation so tapping the input to type doesn't bubble to the
            // container toggle (which would close the menu); just open if closed.
            onPointerDown={(e) => {
              e.stopPropagation();
              if (!isOpen && !disabled) {
                setIsOpen(true);
              }
            }}
          />
          <ChevronDown
            className={cn(
              "h-4 w-4 ml-2 mr-3 transition-transform duration-200",
              "text-theme-text-muted",
              isOpen && "rotate-180 transform"
            )}
          />
        </div>

        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}

        {isOpen &&
          mounted &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              ref={menuRef}
              role="listbox"
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                width: coords.width,
                transform: openUpward ? "translateY(-100%)" : undefined,
              }}
              className={cn(
                // p-1 insets the option backgrounds off the rounded, clipped edge
                // so their corners aren't cut. role="listbox" lets a host modal's
                // outside-click logic treat this portaled menu as "inside".
                `${Z_INDEX.dropdownPortal} max-h-60 overflow-auto rounded-lg border p-1 shadow-lg`,
                "bg-theme-surface border-theme-border"
              )}
            >
              {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={option.value}
                  ref={(el) => {
                    optionRefs.current[index] = el;
                  }}
                  className={getOptionClasses(option.value === value)}
                  // Commit on pointerup (mouse/pen always select; touch swipe scrolls).
                  {...optionPointerProps(() => {
                    onChange(option.value);
                    setIsOpen(false);
                  })}
                  tabIndex={0}
                  onKeyDown={(e) => handleOptionKeyDown(e, index)}
                  role="option"
                  aria-selected={option.value === value}
                >
                  <span>{option.label}</span>
                  {option.value === value && (
                    <Check className="h-4 w-4 text-theme-primary" />
                  )}
                </div>
              ))
            ) : (
              <div
                className={cn(
                  inputPaddingClasses[size],
                  "text-theme-text-muted italic"
                )}
              >
                {noResultsText}
              </div>
            )}

            {allowCreate &&
              searchText &&
              filteredOptions.length === 0 &&
              onCreateNew && (
                <div
                  className={cn(
                    inputPaddingClasses[size],
                    "flex items-center cursor-pointer",
                    "text-theme-primary",
                    "hover:bg-theme-primary-subtle"
                  )}
                  {...optionPointerProps(() => {
                    onCreateNew(searchText);
                    setIsOpen(false);
                  })}
                  ref={(el) => {
                    optionRefs.current[filteredOptions.length] = el;
                  }}
                  tabIndex={0}
                  onKeyDown={(e) =>
                    handleOptionKeyDown(e, filteredOptions.length)
                  }
                  role="option"
                  aria-selected={false}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span>{`${createNewText}: "${searchText}"`}</span>
                </div>
              )}
            </div>,
            document.body
          )}
      </div>
    );
  }
);

SearchableSelectCatto.displayName = "SearchableSelectCatto";

export default SearchableSelectCatto;
