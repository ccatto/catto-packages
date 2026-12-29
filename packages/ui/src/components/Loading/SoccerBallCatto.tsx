// @ccatto/ui - SoccerBallCatto
// White soccer ball with a central black pentagon + radiating seams, inline SVG.
"use client";

import React, { useId } from "react";

export interface SoccerBallCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
}

/**
 * SoccerBallCatto - the soccer-ball loader emblem. Wrap with `animate-spin` to spin.
 */
const SoccerBallCatto: React.FC<SoccerBallCattoProps> = ({ className, title }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `soccer-${uid}`;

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
      </defs>

      <circle
        cx="32"
        cy="32"
        r="30"
        fill={`url(#${gradId})`}
        stroke="#94A3B8"
        strokeWidth="1"
      />

      {/* Seams from each central-pentagon vertex out to the rim. */}
      <g stroke="#334155" strokeWidth="2.5" strokeLinecap="round">
        <line x1="32" y1="23" x2="32" y2="6" />
        <line x1="40.56" y1="29.22" x2="56.7" y2="24" />
        <line x1="37.29" y1="39.28" x2="47.3" y2="53" />
        <line x1="26.71" y1="39.28" x2="16.7" y2="53" />
        <line x1="23.44" y1="29.22" x2="7.3" y2="24" />
      </g>

      {/* Central black pentagon. */}
      <polygon
        points="32,23 40.56,29.22 37.29,39.28 26.71,39.28 23.44,29.22"
        fill="#1E293B"
      />

      {/* Hint of the adjacent black patches at the rim. */}
      <g fill="#1E293B">
        <circle cx="32" cy="7" r="2.6" />
        <circle cx="56.3" cy="23.5" r="2.6" />
        <circle cx="47" cy="52.5" r="2.6" />
        <circle cx="17" cy="52.5" r="2.6" />
        <circle cx="7.7" cy="23.5" r="2.6" />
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

export default SoccerBallCatto;
