// @ccatto/ui - TimePickerCatto Component
// A time-only picker with a string-first 'HH:mm' (24h) value contract. Mirrors
// DatePickerCatto's conventions (sizes/variants/widths/confirm button/theming).
//
// iOS-safe by construction: the public API is plain 'HH:mm' strings and all
// internals use integer minutes-of-day, so there is no Date.toISOString() /
// Invalid-Date crash surface (the reason native <input type="time"> and the
// date-first picker were problematic inside the Capacitor iOS WebView).
"use client";

import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import { Check, Clock, X } from "lucide-react";
import {
  DEFAULT_TIME_PICKER_LABELS,
  type TimePickerLabels,
} from "../../i18n/defaults";
import { cn } from "../../utils";
import ButtonCatto from "../Button/ButtonCatto";

export type TimePickerSize = "small" | "medium" | "large";
export type TimePickerVariant = "outlined" | "filled" | "minimal";
export type TimePickerWidth =
  | "auto"
  | "full"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl";

export interface TimePickerCattoProps {
  /** Selected time as a 24-hour 'HH:mm' string, or null/empty for none. */
  value?: string | null;
  /** Called with a 24-hour 'HH:mm' string, or null when cleared. */
  onChange: (value: string | null) => void;
  /** Placeholder text when no time is selected. */
  placeholder?: string;
  /** Label text displayed above the field. */
  label?: string;
  /** Error message (string) or error state (boolean). */
  error?: string | boolean;
  /** Helper text below the field (hidden when an error string is shown). */
  helperText?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Show the required indicator (*) next to the label. */
  required?: boolean;
  /** Field size. */
  size?: TimePickerSize;
  /** Visual variant. */
  variant?: TimePickerVariant;
  /** Field width (same scale as DatePickerCatto). */
  width?: TimePickerWidth;
  /** Earliest selectable time, 'HH:mm' (inclusive). */
  minTime?: string;
  /** Latest selectable time, 'HH:mm' (inclusive). */
  maxTime?: string;
  /** Minute granularity for the minute wheel. Default 5. */
  step?: number;
  /** Display in 12-hour (AM/PM) format. The emitted value stays 24h 'HH:mm'. */
  use12Hour?: boolean;
  /** Show a clear (X) button when a value is set. Default true. */
  clearable?: boolean;
  /**
   * Stage changes in the popup and commit via an OK (check) button instead of
   * committing on each wheel change. Recommended on mobile. Default false.
   */
  showConfirmButton?: boolean;
  /** i18n label overrides. */
  labels?: TimePickerLabels;
  /** Extra classes for the outer wrapper. */
  className?: string;
  /** Accessible label (falls back to `label` or the placeholder). */
  "aria-label"?: string;
  /** Field id. */
  id?: string;
  /** Form field name (a hidden input mirrors the 'HH:mm' value). */
  name?: string;
  /** Called when the field loses focus. */
  onBlur?: () => void;
}

// ----- time helpers (integer minutes-of-day; no Date, no crash surface) -----

const pad2 = (n: number) => n.toString().padStart(2, "0");

/** Parse a 24-hour 'HH:mm' string to minutes-of-day, or null if invalid. */
const parseHHmm = (v: string | null | undefined): number | null => {
  if (typeof v !== "string") return null;
  const m = v.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (
    !Number.isInteger(h) ||
    !Number.isInteger(min) ||
    h < 0 ||
    h > 23 ||
    min < 0 ||
    min > 59
  ) {
    return null;
  }
  return h * 60 + min;
};

/** minutes-of-day -> '24h HH:mm' */
const toHHmm = (mins: number): string =>
  `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`;

/**
 * Parse free-typed input into minutes-of-day. Accepts '14:30', '2:30 PM',
 * '2:30pm', '9 am', '930', '1430'. Returns null if unparseable.
 */
const parseTyped = (raw: string): number | null => {
  const s = raw.trim().toLowerCase();
  if (!s) return null;

  const mer = /(a|p)m?\s*$/.exec(s);
  const meridiem = mer ? mer[1] : null;
  const core = s.replace(/\s*[ap]m?\s*$/, "").trim();

  let h: number;
  let min: number;

  const colon = core.match(/^(\d{1,2}):(\d{2})$/);
  if (colon) {
    h = Number(colon[1]);
    min = Number(colon[2]);
  } else if (/^\d{3,4}$/.test(core)) {
    // '930' -> 9:30, '1430' -> 14:30
    const digits = core.padStart(4, "0");
    h = Number(digits.slice(0, 2));
    min = Number(digits.slice(2));
  } else if (/^\d{1,2}$/.test(core)) {
    h = Number(core);
    min = 0;
  } else {
    return null;
  }

  if (meridiem) {
    if (h < 1 || h > 12) return null;
    if (meridiem === "p") h = h === 12 ? 12 : h + 12;
    else h = h === 12 ? 0 : h;
  }

  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
};

/**
 * TimePickerCatto - a controlled, string-first ('HH:mm', 24h) time picker.
 *
 * @example
 * <TimePickerCatto value={start || null} onChange={(v) => setStart(v ?? "")} />
 * <TimePickerCatto use12Hour step={15} showConfirmButton value={t} onChange={setT} />
 */
const TimePickerCatto = forwardRef<HTMLDivElement, TimePickerCattoProps>(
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
      width = "auto",
      minTime,
      maxTime,
      step = 5,
      use12Hour = false,
      clearable = true,
      showConfirmButton = false,
      labels,
      className = "",
      id: providedId,
      name,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const resolvedLabels = { ...DEFAULT_TIME_PICKER_LABELS, ...labels };
    const resolvedPlaceholder = placeholder ?? resolvedLabels.placeholder;
    const ariaLabel = rest["aria-label"] ?? label ?? resolvedPlaceholder;

    const [isOpen, setIsOpen] = useState(false);
    const [typed, setTyped] = useState<string | null>(null); // in-progress typing
    const containerRef = useRef<HTMLDivElement>(null);
    const generatedId = useId();
    const inputId = providedId || generatedId;

    const safeStep = Number.isFinite(step) && step > 0 ? Math.floor(step) : 5;
    const minMins = parseHHmm(minTime);
    const maxMins = parseHHmm(maxTime);

    // Committed value as minutes-of-day (null when empty/invalid -> iOS-safe).
    const committed = parseHHmm(value);

    // Draft used while the popup is open (and in confirm mode).
    const [draft, setDraft] = useState<number | null>(committed);

    // Re-seed the draft from the committed value each time the popup opens.
    useEffect(() => {
      if (isOpen) setDraft(committed);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Close on outside click.
    useEffect(() => {
      const onDown = (e: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          setIsOpen(false);
        }
      };
      document.addEventListener("mousedown", onDown);
      return () => document.removeEventListener("mousedown", onDown);
    }, []);

    // Close on Escape.
    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && isOpen) setIsOpen(false);
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }, [isOpen]);

    const clampToRange = (mins: number): number => {
      let next = mins;
      if (minMins !== null && next < minMins) next = minMins;
      if (maxMins !== null && next > maxMins) next = maxMins;
      return next;
    };

    // The time currently reflected by the wheels (draft when open, else value).
    const active = isOpen ? draft : committed;
    const refMins = active ?? 0;
    const hours24 = Math.floor(refMins / 60);
    const minutes = refMins % 60;
    const hour12 = hours24 % 12 || 12;
    const meridiem: "AM" | "PM" = hours24 < 12 ? "AM" : "PM";

    const hourOptions = use12Hour
      ? Array.from({ length: 12 }, (_, i) => i + 1)
      : Array.from({ length: 24 }, (_, i) => i);
    const minuteOptions = Array.from(
      { length: Math.ceil(60 / safeStep) },
      (_, i) => i * safeStep
    ).filter((m) => m < 60);

    const to24 = (h12: number, mer: "AM" | "PM"): number => {
      const base = h12 % 12;
      return mer === "PM" ? base + 12 : base;
    };

    // Stage (confirm mode) or commit a value.
    const emit = (mins: number | null) => {
      if (mins === null) {
        setDraft(null);
        if (!showConfirmButton) onChange(null);
        return;
      }
      const clamped = clampToRange(mins);
      setDraft(clamped);
      if (!showConfirmButton) onChange(toHHmm(clamped));
    };

    const applyParts = (h24: number, m: number) => emit(h24 * 60 + m);

    const handleHour = (raw: string) => {
      const h = parseInt(raw, 10);
      applyParts(use12Hour ? to24(h, meridiem) : h, minutes);
    };
    const handleMinute = (raw: string) => applyParts(hours24, parseInt(raw, 10));
    const handleMeridiem = (raw: string) =>
      applyParts(to24(hour12, raw as "AM" | "PM"), minutes);

    const handleConfirm = () => {
      onChange(draft === null ? null : toHHmm(draft));
      setIsOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      setDraft(null);
      onChange(null);
    };

    const toggleOpen = () => {
      if (!disabled) setIsOpen((o) => !o);
    };

    // Commit typed free-text on blur / Enter.
    const commitTyped = () => {
      if (typed === null) return;
      const trimmed = typed.trim();
      if (trimmed === "") {
        onChange(null);
      } else {
        const parsed = parseTyped(trimmed);
        if (parsed !== null) onChange(toHHmm(clampToRange(parsed)));
        // If unparseable, keep the previous committed value (ignore the typo).
      }
      setTyped(null);
    };

    // ----- display -----
    const formatDisplay = (mins: number | null): string => {
      if (mins === null) return "";
      const h24 = Math.floor(mins / 60);
      const m = mins % 60;
      if (use12Hour) {
        const h12 = h24 % 12 || 12;
        const mer = h24 < 12 ? "AM" : "PM";
        return `${h12}:${pad2(m)} ${mer}`;
      }
      return `${pad2(h24)}:${pad2(m)}`;
    };

    const inputDisplay =
      typed !== null ? typed : committed !== null ? formatDisplay(committed) : "";

    // ----- styles (mirrors DatePickerCatto) -----
    const sizeClasses = {
      small: "h-8 pl-2 pr-2 text-sm",
      medium: "h-10 pl-3 pr-2 text-base",
      large: "h-12 pl-4 pr-2 text-lg",
    };
    const iconSizeClasses = {
      small: "h-3.5 w-3.5",
      medium: "h-4 w-4",
      large: "h-5 w-5",
    };
    const widthClasses = {
      auto: "w-auto",
      full: "w-full",
      xs: "w-20",
      sm: "w-32",
      md: "w-48",
      lg: "w-64",
      xl: "w-full md:w-96",
    };

    const hasError = Boolean(error);
    const focusBorder = hasError
      ? "border-red-500 dark:border-red-400"
      : "border-theme-secondary";
    const baseBorder = hasError
      ? "border-red-500 dark:border-red-400"
      : "border-theme-border";

    const getVariantClasses = () => {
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

    const focusClasses =
      isOpen && !disabled
        ? hasError
          ? "ring-4 ring-red-500/20 dark:ring-red-400/20 shadow-lg shadow-red-500/10"
          : "ring-4 ring-theme-secondary shadow-lg shadow-theme-secondary"
        : "";

    const timeSelectClasses = cn(
      "rounded-md border border-theme-border bg-theme-surface px-2 py-1 text-sm text-theme-text",
      "focus:outline-none focus:ring-2 focus:ring-theme-secondary"
    );

    const showClear = clearable && committed !== null && !disabled;
    const confirmMode = showConfirmButton;

    return (
      <div
        ref={ref}
        className={cn("relative", widthClasses[width], className)}
      >
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-theme-text-muted mb-1"
          >
            {label}
            {required && (
              <span className="ml-1 text-red-500 dark:text-red-400">*</span>
            )}
          </label>
        )}

        <div ref={containerRef} className="relative">
          {/* Hidden input mirrors the 'HH:mm' value for native form submission. */}
          <input type="hidden" id={inputId} name={name} value={value ?? ""} />

          <div
            className={cn(
              "flex items-center rounded-md transition-all duration-200",
              sizeClasses[size],
              getVariantClasses(),
              focusClasses,
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            {/* Editable field: type-to-enter (e.g. "2:30 PM" or "14:30"). */}
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              role="combobox"
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              aria-controls={`${inputId}-popup`}
              aria-label={ariaLabel}
              aria-invalid={hasError ? "true" : undefined}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              value={inputDisplay}
              placeholder={resolvedPlaceholder}
              onChange={(e) => setTyped(e.target.value)}
              onFocus={() => !disabled && setIsOpen(true)}
              onBlur={() => {
                commitTyped();
                onBlur?.();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitTyped();
                  setIsOpen(false);
                }
              }}
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-theme-text-muted"
            />

            {showClear && (
              <button
                type="button"
                tabIndex={-1}
                onClick={handleClear}
                aria-label={resolvedLabels.clearButton}
                className="p-1 rounded-full text-theme-text-muted hover:text-theme-text focus:outline-none focus:ring-2 focus:ring-theme-secondary"
              >
                <X className={iconSizeClasses[size]} />
              </button>
            )}

            <button
              type="button"
              onClick={toggleOpen}
              disabled={disabled}
              aria-label={resolvedLabels.clockButton}
              className="p-1 ml-0.5 rounded-full text-theme-text-muted hover:text-theme-text focus:outline-none focus:ring-2 focus:ring-theme-secondary"
            >
              <Clock className={iconSizeClasses[size]} />
            </button>
          </div>

          {/* Popup: hour / minute (/ AM-PM) wheels + optional confirm. */}
          {isOpen && (
            <div
              id={`${inputId}-popup`}
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel}
              className={cn(
                "absolute z-50 mt-1 left-0 top-full",
                "rounded-lg border border-theme-border bg-theme-surface p-3 shadow-xl",
                "max-sm:fixed max-sm:left-2 max-sm:right-2 max-sm:w-auto"
              )}
            >
              <div className="flex items-center gap-2">
                <select
                  aria-label={resolvedLabels.hourLabel}
                  value={use12Hour ? hour12 : hours24}
                  onChange={(e) => handleHour(e.target.value)}
                  className={timeSelectClasses}
                >
                  {hourOptions.map((h) => (
                    <option key={h} value={h}>
                      {use12Hour ? h : pad2(h)}
                    </option>
                  ))}
                </select>
                <span className="text-theme-text-muted">:</span>
                <select
                  aria-label={resolvedLabels.minuteLabel}
                  value={minutes}
                  onChange={(e) => handleMinute(e.target.value)}
                  className={timeSelectClasses}
                >
                  {minuteOptions.map((m) => (
                    <option key={m} value={m}>
                      {pad2(m)}
                    </option>
                  ))}
                </select>
                {use12Hour && (
                  <select
                    aria-label={resolvedLabels.meridiemLabel}
                    value={meridiem}
                    onChange={(e) => handleMeridiem(e.target.value)}
                    className={timeSelectClasses}
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                )}
              </div>

              {confirmMode && (
                <div className="mt-3 flex items-center justify-between">
                  <ButtonCatto
                    variant="ghost"
                    size="small"
                    width="fit"
                    onClick={() => emit(null)}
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

        {error && typeof error === "string" && (
          <p
            id={`${inputId}-error`}
            className="mt-1 text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            {error}
          </p>
        )}
        {helperText && !(error && typeof error === "string") && (
          <p
            id={`${inputId}-helper`}
            className="mt-1 text-sm text-theme-text-subtle"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

TimePickerCatto.displayName = "TimePickerCatto";

export default TimePickerCatto;
