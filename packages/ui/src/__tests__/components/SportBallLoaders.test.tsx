// @ccatto/ui - Sport-ball loader variants (tennis/soccer/baseball/softball/volleyball/hockey)
import { describe, expect, it } from "vitest";
import TennisBallCatto from "../../components/Loading/TennisBallCatto";
import SoccerBallCatto from "../../components/Loading/SoccerBallCatto";
import BaseballCatto from "../../components/Loading/BaseballCatto";
import VolleyballCatto from "../../components/Loading/VolleyballCatto";
import HockeyPuckCatto from "../../components/Loading/HockeyPuckCatto";
import InlineLoadingCatto from "../../components/Loading/InlineLoadingCatto";
import PageLoadingCatto from "../../components/Loading/PageLoadingCatto";
import { render, screen } from "../test-utils";

const BALLS = [
  ["TennisBallCatto", TennisBallCatto],
  ["SoccerBallCatto", SoccerBallCatto],
  ["BaseballCatto", BaseballCatto],
  ["VolleyballCatto", VolleyballCatto],
  ["HockeyPuckCatto", HockeyPuckCatto],
] as const;

describe("sport ball emblems", () => {
  it.each(BALLS)("%s renders an svg, decorative by default", (_name, Ball) => {
    const { container } = render(<Ball className="h-8 w-8" />);
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg).toBeInTheDocument();
    expect(svg.getAttribute("class")).toContain("h-8");
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it.each(BALLS)("%s exposes a title as an image when provided", (_name, Ball) => {
    const { container } = render(<Ball title="Ball" />);
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg).toHaveAttribute("role", "img");
    expect(container.querySelector("title")?.textContent).toBe("Ball");
  });

  it.each(BALLS)("%s uses a unique gradient id per instance", (_name, Ball) => {
    const { container } = render(
      <>
        <Ball />
        <Ball />
      </>
    );
    const grads = Array.from(
      container.querySelectorAll("radialGradient")
    ).map((g) => g.id);
    expect(grads.length).toBe(2);
    expect(grads[0]).not.toBe(grads[1]);
  });

  it("BaseballCatto renders both baseball (white) and softball (yellow) tones", () => {
    const white = render(<BaseballCatto tone="white" />);
    const yellow = render(<BaseballCatto tone="yellow" />);
    expect(white.container.querySelector("svg")).toBeInTheDocument();
    expect(yellow.container.querySelector("svg")).toBeInTheDocument();
    // Softball's gradient uses the yellow highlight stop.
    expect(yellow.container.innerHTML).toContain("#F7FF8A");
    expect(white.container.innerHTML).not.toContain("#F7FF8A");
  });
});

const SPORT_VARIANTS = [
  "pickleball",
  "tennis",
  "soccer",
  "baseball",
  "softball",
  "volleyball",
  "hockey",
] as const;

describe("loader sport variants", () => {
  it.each(SPORT_VARIANTS)(
    "InlineLoadingCatto variant=%s renders an announced spinning ball",
    (variant) => {
      render(<InlineLoadingCatto variant={variant} />);
      const status = screen.getByRole("status");
      expect(status).toHaveAttribute("aria-live", "polite");
      expect(status.querySelector("svg")).toBeInTheDocument();
      expect(status.querySelector(".animate-spin")).toBeInTheDocument();
    }
  );

  it.each(SPORT_VARIANTS)(
    "PageLoadingCatto variant=%s renders an announced spinning ball",
    (variant) => {
      render(<PageLoadingCatto variant={variant} />);
      expect(screen.getByRole("status")).toBeInTheDocument();
    }
  );

  it("default spinner has no status role (unchanged)", () => {
    render(<InlineLoadingCatto />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
