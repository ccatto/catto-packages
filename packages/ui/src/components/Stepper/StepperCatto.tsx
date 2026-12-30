// @ccatto/ui - StepperCatto Component
// Flagship progress stepper: labeled steps with green-complete / accent-current /
// gray-upcoming states, connectors, horizontal (mobile-scroll + auto-center) or
// vertical orientation. Presentational + controlled; derive status from
// `currentStep` or set per-step `status`.
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "../../utils";

export type StepStatus = "complete" | "current" | "upcoming";

export interface StepItemCatto {
  /** Visible label under (horizontal) / beside (vertical) the circle. */
  label: string;
  /** Stable key (defaults to the index). */
  key?: string;
  /** Optional detail text (shown in vertical orientation). */
  description?: React.ReactNode;
  /** Overrides the number/check inside the circle. */
  icon?: React.ReactNode;
  /** Explicit status; overrides the `currentStep`-derived status. */
  status?: StepStatus;
}

export type StepperSize = "sm" | "md" | "lg";
export type StepperOrientation = "horizontal" | "vertical";

export interface StepperCattoProps {
  /** Ordered steps. */
  steps: StepItemCatto[];
  /**
   * Active step (0-indexed). For steps without an explicit `status`: index `<`
   * current → complete, `===` → current, `>` → upcoming.
   */
  currentStep?: number;
  /** Layout. Default "horizontal". */
  orientation?: StepperOrientation;
  /** Circle/label sizing. Default "md". */
  size?: StepperSize;
  /** When set, steps are buttons and this fires on click. */
  onStepClick?: (index: number, step: StepItemCatto) => void;
  /** Horizontal only: scroll the current step into view. Default true. */
  autoScrollCurrent?: boolean;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Accessible name for the step list. */
  "aria-label"?: string;
}

const circleSize: Record<StepperSize, string> = {
  sm: "h-6 w-6 text-xs",
  md: "h-8 w-8 text-sm",
  lg: "h-10 w-10 text-base",
};
const iconSize: Record<StepperSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};
const labelSize: Record<StepperSize, string> = {
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
};
// Drop the horizontal connector to the circle's vertical center (half the circle
// height minus half the 2px line), so it sits across the circles, not the labels.
// Applied as an inline style (not an arbitrary `mt-[Npx]` class) so the offset
// survives in any consumer's Tailwind build, whether or not it scans our dist.
const connectorMtPx: Record<StepperSize, number> = {
  sm: 11, // h-6 (24px) center 12 - 1
  md: 15, // h-8 (32px) center 16 - 1
  lg: 19, // h-10 (40px) center 20 - 1
};

const circleColors: Record<StepStatus, string> = {
  complete: "bg-green-500 text-white",
  current: "bg-theme-secondary text-theme-on-secondary",
  upcoming:
    "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
};
const labelColors: Record<StepStatus, string> = {
  complete: "text-theme-text",
  current: "text-theme-secondary",
  upcoming: "text-theme-text-subtle",
};

/**
 * StepperCatto - the recommended progress stepper (labels, status colors,
 * connectors, horizontal/vertical, mobile-aware).
 *
 * @example
 * <StepperCatto
 *   steps={[{ label: "Created" }, { label: "Teams" }, { label: "Playing" }]}
 *   currentStep={1}
 * />
 */
const StepperCatto: React.FC<StepperCattoProps> = ({
  steps,
  currentStep = 0,
  orientation = "horizontal",
  size = "md",
  onStepClick,
  autoScrollCurrent = true,
  className,
  "aria-label": ariaLabel = "Progress",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLLIElement>(null);
  const [showRightFade, setShowRightFade] = useState(false);

  const statusOf = (step: StepItemCatto, index: number): StepStatus => {
    if (step.status) return step.status;
    if (index < currentStep) return "complete";
    if (index === currentStep) return "current";
    return "upcoming";
  };

  // Horizontal: center the current step and show a right-edge "more" hint. Scroll
  // the container directly (not scrollIntoView) so the page never jumps vertically.
  const updateFade = () => {
    const c = containerRef.current;
    if (!c) return;
    setShowRightFade(c.scrollWidth - c.clientWidth - c.scrollLeft > 4);
  };

  useEffect(() => {
    if (orientation !== "horizontal" || !autoScrollCurrent) return;
    const c = containerRef.current;
    const el = currentRef.current;
    if (c && el && typeof c.scrollTo === "function") {
      const target = el.offsetLeft - c.clientWidth / 2 + el.clientWidth / 2;
      c.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
    }
    updateFade();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, steps.length, orientation, autoScrollCurrent]);

  const renderCircle = (status: StepStatus, index: number, step: StepItemCatto) => (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-bold",
        circleSize[size],
        circleColors[status]
      )}
    >
      {step.icon ??
        (status === "complete" ? (
          <Check className={iconSize[size]} aria-hidden="true" />
        ) : (
          index + 1
        ))}
    </span>
  );

  // ----- Vertical -----
  if (orientation === "vertical") {
    return (
      <ol
        aria-label={ariaLabel}
        className={cn("flex flex-col", className)}
      >
        {steps.map((step, index) => {
          const status = statusOf(step, index);
          const isLast = index === steps.length - 1;
          const inner = (
            <>
              <div className="flex flex-col items-center">
                {renderCircle(status, index, step)}
                {!isLast && (
                  <span
                    className={cn(
                      "my-1 w-0.5 flex-1 rounded",
                      status === "complete"
                        ? "bg-green-500"
                        : "bg-gray-200 dark:bg-gray-700"
                    )}
                  />
                )}
              </div>
              <div className="pb-6 pt-1">
                <div
                  className={cn("font-medium", labelSize[size], labelColors[status])}
                >
                  {step.label}
                </div>
                {step.description && (
                  <div className="mt-0.5 text-xs text-theme-text-muted">
                    {step.description}
                  </div>
                )}
              </div>
            </>
          );
          return (
            <li
              key={step.key ?? index}
              aria-current={status === "current" ? "step" : undefined}
              className="flex gap-3"
            >
              {onStepClick ? (
                <button
                  type="button"
                  onClick={() => onStepClick(index, step)}
                  className="flex flex-1 gap-3 text-left"
                >
                  {inner}
                </button>
              ) : (
                inner
              )}
            </li>
          );
        })}
      </ol>
    );
  }

  // ----- Horizontal -----
  return (
    <div className={cn("relative", className)}>
      <div
        ref={containerRef}
        onScroll={updateFade}
        className="overflow-x-auto scrollbar-none"
      >
        <ol
          aria-label={ariaLabel}
          className="flex min-w-max items-start gap-1 py-1"
        >
          {steps.map((step, index) => {
            const status = statusOf(step, index);
            const isLast = index === steps.length - 1;
            const cell = (
              <div className="flex flex-col items-center gap-1 px-1">
                {renderCircle(status, index, step)}
                <span
                  className={cn(
                    "whitespace-nowrap font-medium",
                    labelSize[size],
                    labelColors[status]
                  )}
                >
                  {step.label}
                </span>
              </div>
            );
            return (
              <li
                key={step.key ?? index}
                ref={status === "current" ? currentRef : undefined}
                aria-current={status === "current" ? "step" : undefined}
                className="flex items-start"
              >
                {onStepClick ? (
                  <button
                    type="button"
                    onClick={() => onStepClick(index, step)}
                    className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-secondary"
                  >
                    {cell}
                  </button>
                ) : (
                  cell
                )}
                {!isLast && (
                  <span
                    // Vertically centered on the circle (not the circle+label cell)
                    // via inline margin so it is build-independent in any consumer.
                    style={{ marginTop: connectorMtPx[size] }}
                    className={cn(
                      "mx-0.5 h-0.5 w-6 rounded",
                      // The connector is "done" when the NEXT step is reached.
                      index < currentStep
                        ? "bg-green-500"
                        : "bg-gray-200 dark:bg-gray-700"
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {/* Mobile scroll hint. */}
      {showRightFade && (
        <div className="pointer-events-none absolute right-0 top-4 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-gray-200/90 text-gray-600 shadow dark:bg-gray-700/90 dark:text-gray-300 sm:hidden">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </div>
      )}
    </div>
  );
};

export default StepperCatto;
