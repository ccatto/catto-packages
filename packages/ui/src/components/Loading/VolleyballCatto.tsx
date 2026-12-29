// @ccatto/ui - VolleyballCatto
// White volleyball with curved panel seams, inline SVG.
"use client";

import React, { useId } from "react";

export interface VolleyballCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
}

/**
 * VolleyballCatto - the volleyball loader emblem. Wrap with `animate-spin` to spin.
 */
const VolleyballCatto: React.FC<VolleyballCattoProps> = ({ className, title }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `volley-${uid}`;
  const clipId = `volleyClip-${uid}`;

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
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="30"
        fill={`url(#${gradId})`}
        stroke="#94A3B8"
        strokeWidth="1"
      />

      {/* Curved panel seams (clipped to the ball). */}
      <g
        clipPath={`url(#${clipId})`}
        fill="none"
        stroke="#64748B"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <path d="M32 2 C 23 18, 23 30, 14 40 C 9 45, 7 52, 8 60" />
        <path d="M32 2 C 41 18, 41 30, 50 40 C 55 45, 57 52, 56 60" />
        <path d="M2 30 C 20 38, 44 38, 62 30" />
        <path d="M32 10 C 28 26, 28 40, 24 58" />
        <path d="M32 10 C 36 26, 36 40, 40 58" />
      </g>

      <ellipse
        cx="23"
        cy="21"
        rx="8"
        ry="5.5"
        fill="#FFFFFF"
        opacity="0.5"
        transform="rotate(-35 23 21)"
      />
    </svg>
  );
};

export default VolleyballCatto;
