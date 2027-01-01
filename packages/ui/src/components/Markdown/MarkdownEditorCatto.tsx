// @ccatto/ui - MarkdownEditorCatto Component
// A Markdown textarea with an Edit / Preview toggle. Preview uses MarkdownCatto.
"use client";

import React, { useState } from "react";
import { cn } from "../../utils";
import MarkdownCatto, { type MarkdownSize } from "./MarkdownCatto";

export interface MarkdownEditorCattoProps {
  /** Current Markdown source. */
  value: string;
  /** Called with the new Markdown source on edit. */
  onChange: (value: string) => void;
  /** Base text size for the preview. Default "md". */
  size?: MarkdownSize;
  /** Textarea placeholder. */
  placeholder?: string;
  /** Textarea rows (edit mode). Default 12. */
  rows?: number;
  /** Disable editing. */
  disabled?: boolean;
  /** Label for the Edit tab. Default "Edit". */
  editLabel?: string;
  /** Label for the Preview tab. Default "Preview". */
  previewLabel?: string;
  /** Extra classes for the wrapper. */
  className?: string;
}

/**
 * MarkdownEditorCatto - a textarea (Markdown in) with an Edit / Preview toggle;
 * Preview renders the live MarkdownCatto output. For admin-authored content.
 */
const MarkdownEditorCatto: React.FC<MarkdownEditorCattoProps> = ({
  value,
  onChange,
  size = "md",
  placeholder = "Write Markdown...",
  rows = 12,
  disabled = false,
  editLabel = "Edit",
  previewLabel = "Preview",
  className,
}) => {
  const [mode, setMode] = useState<"edit" | "preview">("edit");

  const tabClasses = (active: boolean) =>
    cn(
      "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-theme-secondary",
      active
        ? "bg-theme-secondary text-theme-on-secondary"
        : "text-theme-text-muted hover:bg-theme-surface-secondary"
    );

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        aria-label="Markdown editor mode"
        className="mb-2 flex gap-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "edit"}
          className={tabClasses(mode === "edit")}
          onClick={() => setMode("edit")}
        >
          {editLabel}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "preview"}
          className={tabClasses(mode === "preview")}
          onClick={() => setMode("preview")}
        >
          {previewLabel}
        </button>
      </div>

      {mode === "edit" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className={cn(
            "w-full rounded-md border border-theme-border bg-theme-surface p-3 font-mono text-sm text-theme-text",
            // Inset ring so a textarea flush to its container is not clipped on
            // the left/right edges by the parent (renders inside the box).
            "focus:outline-none focus:ring-2 focus:ring-inset focus:ring-theme-secondary",
            "placeholder:text-theme-text-subtle disabled:opacity-50"
          )}
        />
      ) : (
        <div className="min-h-[6rem] rounded-md border border-theme-border bg-theme-surface p-3">
          {value.trim() ? (
            <MarkdownCatto content={value} size={size} />
          ) : (
            <p className="text-sm italic text-theme-text-subtle">
              Nothing to preview yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default MarkdownEditorCatto;
