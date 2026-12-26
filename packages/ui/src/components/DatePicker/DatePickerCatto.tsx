// @ccatto/ui - DatePickerCatto Component
"use client";

import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import { Calendar, Check, X } from "lucide-react";
import {
  DEFAULT_DATE_PICKER_LABELS,
  type DatePickerLabels,
} from "../../i18n/defaults";
import { cn } from "../../utils";
import CalendarCatto, { type CalendarTheme } from "../Calendar/CalendarCatto";
import ButtonCatto from "../Button/ButtonCatto";

// A truthy Date can still be an "Invalid Date" (e.g. new Date("2026-12-25 12:19")
// is valid on Chrome but Invalid on iOS/WebKit's stricter parser). Calling
// .toISOString()/.getHours() on one throws / yields NaN, which crashed the picker
// inside the iOS app. Guard every date operation with this.
const isValidDate = (d: Date | null | undefined): d is Date =>
  d instanceof Date && !Number.isNaN(d.getTime());

export type DatePickerSize = "small" | "medium" | "large";
export type DatePickerVariant = "outlined" | "filled" | "minimal";
export type DatePickerWidth =
  | "auto"
  | "full"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl";

export interface DatePickerCattoProps {
  /** Selected date value */
  value?: Date | null;
  /** Callback when date changes */
  onChange?: (date: Date | null) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Label text displayed above the input */
  label?: string;
  /** Error message or boolean for error state */
  error?: string | boolean;
  /** Helper text below the input */
  helperText?: string;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Whether the input is required */
  required?: boolean;
  /** Size variant */
  size?: DatePickerSize;
  /** Visual variant */
  variant?: DatePickerVariant;
  /** Width setting */
  width?: DatePickerWidth;
  /** Calendar theme (passed to CalendarCatto) */
  calendarTheme?: CalendarTheme;
  /** Minimum selectable date */
  minDate?: Date;
  /** Maximum selectable date */
  maxDate?: Date;
  /** Date format for display - uses locale-aware formatting by default */
  dateFormat?: Intl.DateTimeFormatOptions;
  /** Whether to show clear button (default: true) */
  clearable?: boolean;
  /**
   * Show time-of-day controls (hour / minute / AM-PM) and include the time in
   * the value. Default: false (date only). Enables `showConfirmButton` by
   * default so the time can be committed explicitly.
   */
  showTimeSelect?: boolean;
  /**
   * Show an OK/confirm button (bottom-right) that commits the selection and
   * closes the popup. When on, picking a day or time *stages* a draft that is
   * only applied on OK (outside-click / Escape cancel the draft). Defaults to
   * `showTimeSelect` — on when time is shown, off for legacy date-only pickers
   * (which keep the click-to-select-and-close behavior).
   */
  showConfirmButton?: boolean;
  /** Use 24-hour time instead of 12-hour AM/PM. Default: false. */
  use24Hour?: boolean;
  /** i18n labels */
  labels?: DatePickerLabels;
  /** Additional CSS classes */
  className?: string;
  /** ID for the input element */
  id?: string;
  /** Name attribute for form submission */
  name?: string;
  /** onBlur handler for React Hook Form */
  onBlur?: () => void;
}

/**
 * DatePickerCatto - A date input with calendar popup
 *
 * Combines an input field with CalendarCatto for a complete date selection experience.
 * Supports min/max date constraints, i18n labels, error states, and React Hook Form.
 *
 * @example
 * ```tsx
 * <DatePickerCatto
 *   label="Start Date"
 *   value={date}
 *   onChange={setDate}
 *   minDate={new Date()}
 *   required
 * />
 * ```
 */
const DatePickerCatto = forwardRef<HTMLDivElement, DatePickerCattoProps>(
  (
    {
      value,
      onChange,
      placeholder,
      label,
      error,
      helperText,
      disabled = false,
      required = false,
      size = "medium",
      variant = "outlined",
      width = "full",
      calendarTheme = "midnightEmber",
      minDate,
      maxDate,
      dateFormat,
      clearable = true,
      showTimeSelect = false,
      showConfirmButton,
      use24Hour = false,
      labels,
      className = "",
      id: providedId,
      name,
      onBlur,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    // Confirm/draft mode: on when a confirm button is requested, and on by
    // default whenever time is shown (you don't want each time tweak to commit).
    const confirmMode = showConfirmButton ?? showTimeSelect;
    // Staged selection used only in confirm mode; committed via the OK button.
    const [draftDate, setDraftDate] = useState<Date | null>(
      isValidDate(value) ? value : null
    );
    const containerRef = useRef<HTMLDivElement>(null);
    const generatedId = useId();
    const inputId = providedId || generatedId;

    // Re-seed the draft from the committed value every time the popup opens, so
    // an abandoned (cancelled) draft never leaks into the next open.
    useEffect(() => {
      if (isOpen) {
        setDraftDate(isValidDate(value) ? value : null);
      }
      // Intentionally seed only on open; depending on `value` here would wipe
      // in-progress edits whenever the parent re-renders with a new reference.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Merge provided labels with defaults
    const resolvedLabels = {
      ...DEFAULT_DATE_PICKER_LABELS,
      ...labels,
    };

    const resolvedPlaceholder = placeholder ?? resolvedLabels.placeholder;

    // Format date (and time, when showTimeSelect) for display
    const formatDate = (date: Date | null | undefined): string => {
      if (!isValidDate(date)) return "";

      const defaultFormat: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        ...(showTimeSelect
          ? { hour: "2-digit", minute: "2-digit", hour12: !use24Hour }
          : {}),
      };

      try {
        return date.toLocaleString(undefined, dateFormat || defaultFormat);
      } catch {
        return showTimeSelect
          ? date.toLocaleString()
          : date.toLocaleDateString();
      }
    };

    // Handle click outside to close popup
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Handle escape key to close popup
    useEffect(() => {
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape" && isOpen) {
          setIsOpen(false);
        }
      };

      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen]);

    // The date currently shown/selected in the popup (draft in confirm mode).
    // Normalize to null when invalid so nothing downstream sees an Invalid Date.
    const rawActiveDate = confirmMode ? draftDate : value ?? null;
    const activeDate = isValidDate(rawActiveDate) ? rawActiveDate : null;

    // Reference used to populate the time-of-day controls. Falls back to "now"
    // so the hour/minute selects always render a concrete value.
    const timeRef = activeDate ?? new Date();
    const hours24 = timeRef.getHours();
    const minutes = timeRef.getMinutes();
    const hour12 = hours24 % 12 || 12;
    const meridiem: "AM" | "PM" = hours24 < 12 ? "AM" : "PM";

    const hourOptions = use24Hour
      ? Array.from({ length: 24 }, (_, i) => i)
      : Array.from({ length: 12 }, (_, i) => i + 1);
    const minuteOptions = Array.from({ length: 60 }, (_, i) => i);
    const pad2 = (n: number) => n.toString().padStart(2, "0");

    const to24Hour = (h12: number, m: "AM" | "PM"): number => {
      const base = h12 % 12; // 12 -> 0
      return m === "PM" ? base + 12 : base;
    };

    // Stage (confirm mode) or commit (legacy) a chosen date.
    const applyDate = (next: Date | null) => {
      if (confirmMode) {
        setDraftDate(next);
      } else {
        onChange?.(next);
        if (!showTimeSelect) {
          setIsOpen(false); // legacy date-only: picking a day closes the popup
        }
      }
    };

    // Handle date selection from the calendar grid (a day at midnight) —
    // merge in the current time-of-day when showTimeSelect is on.
    const handleDateSelect = (date: Date) => {
      const merged = new Date(date);
      if (showTimeSelect) {
        merged.setHours(hours24, minutes, 0, 0);
      } else {
        merged.setHours(0, 0, 0, 0);
      }
      applyDate(merged);
    };

    // Apply a time-of-day change to the active date (or to today if none yet).
    const applyTime = (newHours24: number, newMinutes: number) => {
      const base = activeDate ?? new Date();
      const next = new Date(base);
      next.setHours(newHours24, newMinutes, 0, 0);
      if (confirmMode) {
        setDraftDate(next);
      } else {
        onChange?.(next);
      }
    };

    const handleHourChange = (raw: string) => {
      const h = parseInt(raw, 10);
      applyTime(use24Hour ? h : to24Hour(h, meridiem), minutes);
    };
    const handleMinuteChange = (raw: string) => {
      applyTime(hours24, parseInt(raw, 10));
    };
    const handleMeridiemChange = (raw: string) => {
      applyTime(to24Hour(hour12, raw as "AM" | "PM"), minutes);
    };

    // Commit the staged draft and close (confirm-mode OK button).
    const handleConfirm = () => {
      onChange?.(draftDate);
      setIsOpen(false);
    };

    // Reset the staged selection (footer Clear in confirm mode).
    const handleDraftClear = () => {
      setDraftDate(null);
    };

    // Handle clear button click (field-level X)
    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.(null);
      setDraftDate(null);
    };

    // Toggle calendar open/closed
    const toggleCalendar = () => {
      if (!disabled) {
        setIsOpen(!isOpen);
      }
    };

    // Handle keyboard events on the input container
    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCalendar();
      }
    };

    // Size classes
    const sizeClasses = {
      small: "h-8 px-2 text-sm",
      medium: "h-10 px-3 text-base",
      large: "h-12 px-4 text-lg",
    };

    const iconSizeClasses = {
      small: "h-3.5 w-3.5",
      medium: "h-4 w-4",
      large: "h-5 w-5",
    };

    const calendarSizeMap = {
      small: "small" as const,
      medium: "medium" as const,
      large: "large" as const,
    };

    // Width classes
    const widthClasses = {
      auto: "w-auto",
      full: "w-full",
      xs: "w-20",
      sm: "w-32",
      md: "w-48",
      lg: "w-64",
      xl: "w-full md:w-96",
    };

    // Error state
    const hasError = Boolean(error);

    // Variant styles with focus states - explicit Tailwind colors
    const getVariantClasses = () => {
      const focusBorder = hasError
        ? "border-red-500 dark:border-red-400"
        : "border-theme-secondary";

      const baseBorder = hasError
        ? "border-red-500 dark:border-red-400"
        : "border-theme-border";

      switch (variant) {
        case "outlined":
          return cn(
            "border bg-theme-surface text-theme-text",
            isOpen ? focusBorder : baseBorder
          );
        case "filled":
          return cn(
            "border-0 border-b-2 bg-theme-surface-secondary text-theme-text",
            isOpen ? focusBorder : baseBorder
          );
        case "minimal":
          return cn(
            "border-0 border-b bg-transparent text-theme-text",
            isOpen ? focusBorder : baseBorder
          );
        default:
          return "";
      }
    };

    // Focus ring and glow effect
    const focusClasses =
      isOpen && !disabled
        ? hasError
          ? "ring-4 ring-red-500/20 dark:ring-red-400/20 shadow-lg shadow-red-500/10"
          : "ring-4 ring-theme-secondary shadow-lg shadow-theme-secondary"
        : "";

    // Label classes
    const labelClasses = "block text-sm font-medium text-theme-text-muted mb-1";

    // Time-of-day select styling
    const timeSelectClasses = cn(
      "rounded-md border border-theme-border bg-theme-surface px-2 py-1 text-sm text-theme-text",
      "focus:outline-none focus:ring-2 focus:ring-theme-secondary"
    );

    return (
      <div ref={ref} className={cn("relative", widthClasses[width], className)}>
        {/* Label */}
        {label && (
          <label htmlFor={inputId} className={labelClasses}>
            {label}
            {required && (
              <span className="ml-1 text-red-500 dark:text-red-400">*</span>
            )}
          </label>
        )}

        {/* Input container */}
        <div
          ref={containerRef}
          className={cn(
            "relative flex items-center cursor-pointer rounded-md",
            "transition-all duration-200",
            sizeClasses[size],
            getVariantClasses(),
            focusClasses,
            disabled && "opacity-50 cursor-not-allowed",
            "hover:border-theme-border-strong"
          )}
          onClick={toggleCalendar}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-controls={`${inputId}-calendar`}
          aria-label={label || resolvedPlaceholder}
          tabIndex={disabled ? -1 : 0}
        >
          {/* Hidden input for form submission. Guard toISOString: an Invalid
              Date is truthy but throws RangeError here (the iOS crash). */}
          <input
            type="hidden"
            id={inputId}
            name={name}
            value={isValidDate(value) ? value.toISOString() : ""}
            aria-invalid={hasError ? "true" : undefined}
            aria-describedby={
              error && typeof error === "string"
                ? `${inputId}-error`
                : helperText
                ? `${inputId}-helper`
                : undefined
            }
          />

          {/* Display value or placeholder (invalid dates show the placeholder) */}
          <span
            className={cn(
              "flex-1 truncate select-none",
              !isValidDate(value) && "text-theme-text-muted"
            )}
          >
            {isValidDate(value) ? formatDate(value) : resolvedPlaceholder}
          </span>

          {/* Clear button */}
          {clearable && isValidDate(value) && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className={cn(
                "p-1 rounded-full hover:bg-theme-surface-secondary",
                "text-theme-text-muted hover:text-theme-text",
                "transition-colors duration-150",
                "focus:outline-none focus:ring-2 focus:ring-theme-secondary"
              )}
              aria-label={resolvedLabels.clearButton}
            >
              <X className={iconSizeClasses[size]} />
            </button>
          )}

          {/* Calendar icon button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCalendar();
            }}
            className={cn(
              "p-1 ml-1 rounded-full",
              "text-theme-text-muted hover:text-theme-text",
              "transition-colors duration-150",
              "focus:outline-none focus:ring-2 focus:ring-theme-secondary"
            )}
            aria-label={resolvedLabels.calendarButton}
            disabled={disabled}
          >
            <Calendar className={iconSizeClasses[size]} />
          </button>

          {/* Calendar popup */}
          {isOpen && (
            <div
              id={`${inputId}-calendar`}
              role="dialog"
              aria-modal="true"
              aria-label="Choose date"
              className={cn(
                "absolute z-50 mt-1 top-full left-0",
                "overflow-hidden rounded-lg shadow-xl",
                // Ensure calendar is visible on mobile
                "max-sm:fixed max-sm:left-2 max-sm:right-2 max-sm:w-auto"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <CalendarCatto
                value={activeDate || new Date()}
                onChange={handleDateSelect}
                size={calendarSizeMap[size]}
                theme={calendarTheme}
                variant="outlined"
                minDate={minDate}
                maxDate={maxDate}
              />

              {/* Time-of-day controls and/or OK/Clear actions */}
              {(showTimeSelect || confirmMode) && (
                <div className="space-y-3 border-t border-theme-border bg-theme-surface p-3">
                  {showTimeSelect && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-theme-text-muted">
                        {resolvedLabels.timeLabel}
                      </span>
                      <div className="ml-auto flex items-center gap-1">
                        <select
                          aria-label={resolvedLabels.hourLabel}
                          value={use24Hour ? hours24 : hour12}
                          onChange={(e) => handleHourChange(e.target.value)}
                          className={timeSelectClasses}
                        >
                          {hourOptions.map((h) => (
                            <option key={h} value={h}>
                              {use24Hour ? pad2(h) : h}
                            </option>
                          ))}
                        </select>
                        <span className="text-theme-text-muted">:</span>
                        <select
                          aria-label={resolvedLabels.minuteLabel}
                          value={minutes}
                          onChange={(e) => handleMinuteChange(e.target.value)}
                          className={timeSelectClasses}
                        >
                          {minuteOptions.map((m) => (
                            <option key={m} value={m}>
                              {pad2(m)}
                            </option>
                          ))}
                        </select>
                        {!use24Hour && (
                          <select
                            aria-label={resolvedLabels.meridiemLabel}
                            value={meridiem}
                            onChange={(e) =>
                              handleMeridiemChange(e.target.value)
                            }
                            className={timeSelectClasses}
                          >
                            <option value="AM">AM</option>
                            <option value="PM">PM</option>
                          </select>
                        )}
                      </div>
                    </div>
                  )}

                  {confirmMode && (
                    <div className="flex items-center justify-between">
                      <ButtonCatto
                        variant="ghost"
                        size="small"
                        width="fit"
                        onClick={handleDraftClear}
                      >
                        {resolvedLabels.clearButton}
                      </ButtonCatto>
                      <ButtonCatto
                        variant="primary"
                        size="small"
                        width="fit"
                        onClick={handleConfirm}
                        leftIcon={<Check className="h-4 w-4" />}
                      >
                        {resolvedLabels.okButton}
                      </ButtonCatto>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error message */}
        {error && typeof error === "string" && (
          <p
            id={`${inputId}-error`}
            className="mt-1 text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            {error}
          </p>
        )}

        {/* Helper text (only shown when no error message) */}
        {helperText && !(error && typeof error === "string") && (
          <p
            id={`${inputId}-helper`}
            className="mt-1 text-sm text-theme-text-muted"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

DatePickerCatto.displayName = "DatePickerCatto";

export default DatePickerCatto;
