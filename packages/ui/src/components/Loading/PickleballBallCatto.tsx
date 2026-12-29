// @ccatto/ui - PickleballBallCatto
// A neon-green pickleball drawn as inline SVG (no image files, no deps). Purely
// presentational: it fills its container; the parent applies any spin animation.
"use client";

import React, { useId } from "react";

export interface PickleballBallCattoProps {
  /** Classes for the <svg> (typically sizing, e.g. "h-8 w-8"). */
  className?: string;
  /** Accessible <title> for the SVG (omit when a parent provides the label). */
  title?: string;
}

// Center + a ring of 6 holes. Not all 40 real holes (illegible when tiny) - just
// enough, asymmetric with the gradient highlight, to read as a pickleball + show spin.
const HOLES: { cx: number; cy: number; r: number }[] = [
  { cx: 32, cy: 32, r: 5 }, // center
  { cx: 32, cy: 15, r: 4.5 }, // top
  { cx: 46.7, cy: 23.5, r: 4.5 },
  { cx: 46.7, cy: 40.5, r: 4.5 },
  { cx: 32, cy: 49, r: 4.5 },
  { cx: 17.3, cy: 40.5, r: 4.5 },
  { cx: 17.3, cy: 23.5, r: 4.5 },
];

/**
 * PickleballBallCatto - the neon-green pickleball SVG used by the loader's
 * `variant="pickleball"`. Also usable directly; wrap with `animate-spin` to spin.
 */
const PickleballBallCatto: React.FC<PickleballBallCattoProps> = ({
  className,
  title,
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `pbBall-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <defs>
        {/* Top-left highlight -> neon green base -> darker edge (gives depth so the
            rotation reads; the highlight sweeps as the ball spins). */}
        <radialGradient id={gradId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#D7FF5E" />
          <stop offset="45%" stopColor="#9BE400" />
          <stop offset="100%" stopColor="#5FA000" />
        </radialGradient>
      </defs>

      {/* Ball */}
      <circle
        cx="32"
        cy="32"
        r="30"
        fill={`url(#${gradId})`}
        stroke="#3F6212"
        strokeWidth="1"
      />

      {/* Holes */}
      {HOLES.map((h, i) => (
        <circle key={i} cx={h.cx} cy={h.cy} r={h.r} fill="#365314" />
      ))}

      {/* Soft specular highlight (rotates with the ball). */}
      <ellipse
        cx="23"
        cy="21"
        rx="9"
        ry="6"
        fill="#FFFFFF"
        opacity="0.3"
        transform="rotate(-35 23 21)"
      />
    </svg>
  );
};

export default PickleballBallCatto;
