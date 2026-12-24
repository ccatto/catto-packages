// @ccatto/ui - ToggleSwitchCatto Component
// Accessible on/off switch (checkbox under the hood) with an optional
// quick-glance status coloring: green when on, red when off.
"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "../../utils";

export type ToggleSwitchSize = "sm" | "md" | "lg";

export interface ToggleSwitchCattoProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Label shown to the right of the switch. */
  label?: ReactNode;
  /** Size of the switch. Default 'md'. */
  size?: ToggleSwitchSize;
  /**
   * Quick-glance status coloring: color the track by state so it reads at a
   * glance — **green when on, red when off**. Default `false`, which keeps the
   * standard themed look (orange when on, gray when off).
   */
  statusColors?: boolean;
  /** Classes for the outer wrapper (the <label>). */
  wrapperClassName?: string;
  /** Classes for the track. */
  className?: string;
}

// Track size + knob size + how far the knob travels when checked.
const sizeTrack: Record<ToggleSwitchSize, string> = {
  sm: "h-5 w-9 after:h-4 after:w-4 peer-checked:after:translate-x-4",
  md: "h-6 w-11 after:h-5 after:w-5 peer-checked:after:translate-x-5",
  lg: "h-7 w-14 after:h-6 after:w-6 peer-checked:after:translate-x-7",
};

const labelSize: Record<ToggleSwitchSize, string> = {
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
};

/**
 * ToggleSwitchCatto - a labeled on/off switch.
 *
 * Renders a visually-hidden checkbox + a CSS `peer` track/knob, so it works with
 * React Hook Form (`{...register('field')}`) and forwards its ref to the input.
 * The public API is otherwise standard checkbox input props (`checked`,
 * `onChange`, `name`, `disabled`, ...).
 *
 * @example
 * <ToggleSwitchCatto checked={on} onChange={(e) => setOn(e.target.checked)} label="Notifications" />
 * // Green when on, red when off — handy for active/inactive status:
 * <ToggleSwitchCatto statusColors {...register('is_active')} label={active ? 'Active' : 'Inactive'} />
 */
const ToggleSwitchCatto = forwardRef<HTMLInputElement, ToggleSwitchCattoProps>(
  (
    {
      label,
      size = "md",
      statusColors = false,
      wrapperClassName,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const trackColors = statusColors
      ? "bg-red-500 dark:bg-red-600 peer-checked:bg-green-500 dark:peer-checked:bg-green-600 peer-focus:ring-green-300 dark:peer-focus:ring-green-800"
      : "bg-gray-200 dark:bg-gray-700 peer-checked:bg-theme-secondary peer-focus:ring-theme-secondary/40";

    return (
      <label
        className={cn(
          "relative inline-flex items-center",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          wrapperClassName
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          className="peer sr-only"
          disabled={disabled}
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "rounded-full transition-colors",
            "after:absolute after:left-[2px] after:top-[2px] after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-['']",
            "peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4",
            sizeTrack[size],
            trackColors,
            className
          )}
        />
        {label != null && (
          <span
            className={cn("ms-3 font-medium text-theme-text", labelSize[size])}
          >
            {label}
          </span>
        )}
      </label>
    );
  }
);

ToggleSwitchCatto.displayName = "ToggleSwitchCatto";

export default ToggleSwitchCatto;
