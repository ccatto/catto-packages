// @ccatto/ui - BaseballCatto
// Baseball (white) or softball (yellow) with red stitched seams, inline SVG.
"use client";

import React, { useId } from "react";

export interface BaseballCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
  /** "white" = baseball (default), "yellow" = softball. */
  tone?: "white" | "yellow";
}

const TONES = {
  white: { hi: "#FFFFFF", mid: "#F1F5F9", edge: "#CBD5E1", stroke: "#94A3B8" },
  yellow: { hi: "#F7FF8A", mid: "#E8F000", edge: "#B9C400", stroke: "#9AA800" },
} as const;

/**
 * BaseballCatto - baseball/softball loader emblem. Wrap with `animate-spin` to spin.
 */
const BaseballCatto: React.FC<BaseballCattoProps> = ({
  className,
  title,
  tone = "white",
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `baseball-${uid}`;
  const c = TONES[tone];

  // Stitch ticks along each seam.
  const left = [
    [23, 14],
    [26, 22],
    [27, 30],
    [26, 38],
    [23, 46],
  ];
  const right = [
    [41, 14],
    [38, 22],
    [37, 30],
    [38, 38],
    [41, 46],
  ];

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={c.hi} />
          <stop offset="70%" stopColor={c.mid} />
          <stop offset="100%" stopColor={c.edge} />
        </radialGradient>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="30"
        fill={`url(#${gradId})`}
        stroke={c.stroke}
        strokeWidth="1"
      />

      {/* Two red seams. */}
      <g fill="none" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round">
        <path d="M23 7 C 29 22, 29 42, 23 57" />
        <path d="M41 7 C 35 22, 35 42, 41 57" />
      </g>

      {/* Red stitch ticks. */}
      <g stroke="#DC2626" strokeWidth="1.6" strokeLinecap="round">
        {left.map(([x, y], i) => (
          <line key={`l${i}`} x1={x - 3} y1={y - 2} x2={x + 3} y2={y + 2} />
        ))}
        {right.map(([x, y], i) => (
          <line key={`r${i}`} x1={x + 3} y1={y - 2} x2={x - 3} y2={y + 2} />
        ))}
      </g>

      <ellipse
        cx="23"
        cy="21"
        rx="8"
        ry="5.5"
        fill="#FFFFFF"
        opacity="0.4"
        transform="rotate(-35 23 21)"
      />
    </svg>
  );
};

export default BaseballCatto;
