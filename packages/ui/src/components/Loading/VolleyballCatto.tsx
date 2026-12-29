// @ccatto/ui - VolleyballCatto
// White volleyball with the classic 3-fold pinwheel seam pattern, inline SVG.
"use client";

import React, { useId } from "react";

export interface VolleyballCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
}

// One crescent seam; rotated 120/240 deg about the center it forms the swirl.
const SEAM = "M16 9 C 35 22, 35 42, 16 55";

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
        stroke="#475569"
        strokeWidth="1.5"
      />

      {/* Three crescent seams rotated 120 deg apart -> the volleyball pinwheel. */}
      <g
        clipPath={`url(#${clipId})`}
        fill="none"
        stroke="#334155"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d={SEAM} />
        <path d={SEAM} transform="rotate(120 32 32)" />
        <path d={SEAM} transform="rotate(240 32 32)" />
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
