// @ccatto/ui - SoccerBallCatto
// White soccer ball with the classic truncated-icosahedron pattern (a central
// black pentagon, five outer black pentagons, and connecting seams), inline SVG.
"use client";

import React, { useId } from "react";

export interface SoccerBallCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> (omit when a parent provides the label). */
  title?: string;
}

const RAD = Math.PI / 180;

/** Points string for a regular pentagon, first vertex at (-90 + rotDeg). */
const pentagon = (cx: number, cy: number, r: number, rotDeg: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (-90 + rotDeg + i * 72) * RAD;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
};

// Central pentagon points up; the five outer pentagons sit along its edge
// directions (offset 36 deg) near the rim, each pointing outward.
const OUTER_ANGLES = [-54, 18, 90, 162, 234];
// Seams run from the central pentagon's vertices (between the outer pentagons).
const SEAM_ANGLES = [-90, -18, 54, 126, 198];

/**
 * SoccerBallCatto - the soccer-ball loader emblem. Wrap with `animate-spin` to spin.
 */
const SoccerBallCatto: React.FC<SoccerBallCattoProps> = ({ className, title }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `soccer-${uid}`;

  const outer = OUTER_ANGLES.map((a) => {
    const cx = 32 + 20 * Math.cos(a * RAD);
    const cy = 32 + 20 * Math.sin(a * RAD);
    return pentagon(cx, cy, 7.2, a + 90); // a vertex points radially outward
  });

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

      {/* Seams between the white hexagons. */}
      <g stroke="#475569" strokeWidth="1.5" strokeLinecap="round">
        {SEAM_ANGLES.map((v, i) => (
          <line
            key={i}
            x1={(32 + 9 * Math.cos(v * RAD)).toFixed(2)}
            y1={(32 + 9 * Math.sin(v * RAD)).toFixed(2)}
            x2={(32 + 29 * Math.cos(v * RAD)).toFixed(2)}
            y2={(32 + 29 * Math.sin(v * RAD)).toFixed(2)}
          />
        ))}
      </g>

      {/* Black pentagons: center + five around the rim. */}
      <g fill="#1E293B">
        <polygon points={pentagon(32, 32, 9, 0)} />
        {outer.map((pts, i) => (
          <polygon key={i} points={pts} />
        ))}
      </g>

      <ellipse
        cx="23"
        cy="21"
        rx="8"
        ry="5.5"
        fill="#FFFFFF"
        opacity="0.45"
        transform="rotate(-35 23 21)"
      />
    </svg>
  );
};

export default SoccerBallCatto;
