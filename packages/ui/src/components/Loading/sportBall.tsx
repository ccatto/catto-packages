// @ccatto/ui - shared loader sport-ball mapping (used by Inline + Page loaders)
"use client";

import React from "react";
import PickleballBallCatto from "./PickleballBallCatto";
import TennisBallCatto from "./TennisBallCatto";
import SoccerBallCatto from "./SoccerBallCatto";
import BaseballCatto from "./BaseballCatto";
import VolleyballCatto from "./VolleyballCatto";
import HockeyPuckCatto from "./HockeyPuckCatto";

export type LoaderVariant =
  | "spinner"
  | "pickleball"
  | "tennis"
  | "soccer"
  | "baseball"
  | "softball"
  | "volleyball"
  | "hockey";

/** Renders the sport-ball/puck SVG for a given loader variant (not "spinner"). */
export const SportBall: React.FC<{ variant: LoaderVariant }> = ({ variant }) => {
  const cls = "h-full w-full";
  switch (variant) {
    case "tennis":
      return <TennisBallCatto className={cls} />;
    case "soccer":
      return <SoccerBallCatto className={cls} />;
    case "baseball":
      return <BaseballCatto className={cls} tone="white" />;
    case "softball":
      return <BaseballCatto className={cls} tone="yellow" />;
    case "volleyball":
      return <VolleyballCatto className={cls} />;
    case "hockey":
      return <HockeyPuckCatto className={cls} />;
    case "pickleball":
    default:
      return <PickleballBallCatto className={cls} />;
  }
};
