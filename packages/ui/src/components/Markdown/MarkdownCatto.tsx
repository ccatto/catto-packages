// @ccatto/ui - MarkdownCatto Component
// Renders Markdown (GFM) to brand-styled, dark-mode-aware HTML.
//
// SECURITY: content is treated as UNTRUSTED (admin-authored, shown to others).
// Raw HTML is NOT enabled - react-markdown ignores embedded HTML by default
// (rendered as literal text, never executed). Do NOT add `rehype-raw`; if raw
// HTML is ever required, gate it behind `rehype-sanitize`.
"use client";

import React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "../../utils";

export type MarkdownSize = "sm" | "md" | "lg";

export interface MarkdownCattoProps {
  /** Markdown source string. */
  content: string;
  /** Base text size. Default "md". */
  size?: MarkdownSize;
  /** Extra classes for the wrapper. */
  className?: string;
}

// Per-element styling so the component carries its own typography (it does NOT
// rely on @tailwindcss/typography being present in the host app). Dark-first, no
// purple, never pure white/black (slate/gray + theme tokens), blue underlined links.
const COMPONENTS: Components = {
  h1: ({ node, ...props }) => (
    <h1
      className="mt-6 mb-3 text-2xl font-bold text-theme-text first:mt-0"
      {...props}
    />
  ),
  h2: ({ node, ...props }) => (
    <h2
      className="mt-6 mb-3 border-b border-theme-border pb-1 text-xl font-semibold text-theme-text first:mt-0"
      {...props}
    />
  ),
  h3: ({ node, ...props }) => (
    <h3
      className="mt-5 mb-2 text-lg font-semibold text-theme-text first:mt-0"
      {...props}
    />
  ),
  h4: ({ node, ...props }) => (
    <h4
      className="mt-4 mb-2 text-base font-semibold text-theme-text first:mt-0"
      {...props}
    />
  ),
  p: ({ node, ...props }) => (
    <p className="my-3 leading-relaxed text-theme-text" {...props} />
  ),
  a: ({ node, ...props }) => (
    <a
      className="text-blue-600 underline underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),
  ul: ({ node, ...props }) => (
    <ul className="my-3 list-disc space-y-1 pl-6" {...props} />
  ),
  ol: ({ node, ...props }) => (
    <ol className="my-3 list-decimal space-y-1 pl-6" {...props} />
  ),
  li: ({ node, ...props }) => (
    <li className="leading-relaxed text-theme-text" {...props} />
  ),
  blockquote: ({ node, ...props }) => (
    <blockquote
      className="my-4 border-l-4 border-theme-border pl-4 italic text-theme-text-muted"
      {...props}
    />
  ),
  hr: ({ node, ...props }) => (
    <hr className="my-6 border-theme-border" {...props} />
  ),
  code: ({ node, ...props }) => (
    <code
      // Inline code gets a chip background; inside a <pre> the arbitrary variants
      // neutralize it so a code block doesn't show a double background.
      className="rounded bg-theme-surface-secondary px-1.5 py-0.5 font-mono text-[0.9em] text-theme-text [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-inherit"
      {...props}
    />
  ),
  pre: ({ node, ...props }) => (
    <pre
      className="my-4 overflow-x-auto rounded-lg bg-theme-surface-secondary p-4 text-sm text-theme-text"
      {...props}
    />
  ),
  // Wrap tables so wide (GFM) tables scroll horizontally instead of breaking
  // the mobile layout.
  table: ({ node, ...props }) => (
    <div className="my-4 overflow-x-auto">
      <table
        className="w-full border-collapse border border-theme-border text-sm"
        {...props}
      />
    </div>
  ),
  thead: ({ node, ...props }) => (
    <thead className="bg-theme-surface-secondary" {...props} />
  ),
  th: ({ node, ...props }) => (
    <th
      className="border border-theme-border px-3 py-2 text-left font-semibold text-theme-text"
      {...props}
    />
  ),
  td: ({ node, ...props }) => (
    <td
      className="border border-theme-border px-3 py-2 align-top text-theme-text"
      {...props}
    />
  ),
};

const sizeClasses: Record<MarkdownSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

/**
 * MarkdownCatto - render Markdown (GFM) as brand-styled, dark-mode-aware HTML.
 *
 * Untrusted-safe: no raw HTML / no script execution (see the file header).
 *
 * @example
 * <MarkdownCatto content={ruleSetMarkdown} />
 */
const MarkdownCatto: React.FC<MarkdownCattoProps> = ({
  content,
  size = "md",
  className,
}) => {
  return (
    <div className={cn("text-theme-text", sizeClasses[size], className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownCatto;
