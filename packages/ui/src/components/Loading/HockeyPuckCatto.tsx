// @ccatto/ui - HockeyPuckCatto
// A hockey puck (angled dark disk / short cylinder), inline SVG. Not a ball - it
// reads as a spinning disk, which is the intended playful effect.
"use client";

import React, { useId } from "react";

export interface HockeyPuckCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
}

/**
 * HockeyPuckCatto - hockey-puck loader emblem. Wrap with `animate-spin` to spin.
 */
const HockeyPuckCatto: React.FC<HockeyPuckCattoProps> = ({ className, title }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `puck-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </radialGradient>
      </defs>

      {/* Body: front rim + sides (darker). */}
      <ellipse cx="32" cy="40" rx="26" ry="12" fill="#1E293B" />
      <rect x="6" y="26" width="52" height="14" fill="#1E293B" />
      {/* Side/front rim definition (shows on dark backgrounds). */}
      <path
        d="M6 26 L6 40 A26 12 0 0 0 58 40 L58 26"
        fill="none"
        stroke="#475569"
        strokeWidth="1.5"
      />

      {/* Top face. */}
      <ellipse
        cx="32"
        cy="26"
        rx="26"
        ry="12"
        fill={`url(#${gradId})`}
        stroke="#64748B"
        strokeWidth="1.5"
      />

      {/* Rotating highlight on the top face (makes the spin visible). */}
      <ellipse cx="24" cy="23" rx="8" ry="3" fill="#94A3B8" opacity="0.45" />
    </svg>
  );
};

export default HockeyPuckCatto;
