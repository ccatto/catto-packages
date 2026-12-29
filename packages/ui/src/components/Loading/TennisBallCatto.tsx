// @ccatto/ui - TennisBallCatto
// Optic-yellow tennis ball with its white S-seam, drawn as inline SVG.
"use client";

import React, { useId } from "react";

export interface TennisBallCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
}

/**
 * TennisBallCatto - the tennis-ball loader emblem. Wrap with `animate-spin` to spin.
 */
const TennisBallCatto: React.FC<TennisBallCattoProps> = ({ className, title }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `tennis-${uid}`;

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
          <stop offset="0%" stopColor="#E8FF3A" />
          <stop offset="45%" stopColor="#C8E000" />
          <stop offset="100%" stopColor="#8FAF00" />
        </radialGradient>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="30"
        fill={`url(#${gradId})`}
        stroke="#7A9400"
        strokeWidth="1"
      />

      {/* White S-curve seam: two opposing arcs that wrap the ball. */}
      <g fill="none" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round">
        <path d="M6 20 C 22 30, 22 34, 6 44" />
        <path d="M58 20 C 42 30, 42 34, 58 44" />
      </g>

      <ellipse
        cx="23"
        cy="21"
        rx="9"
        ry="6"
        fill="#FFFFFF"
        opacity="0.28"
        transform="rotate(-35 23 21)"
      />
    </svg>
  );
};

export default TennisBallCatto;
