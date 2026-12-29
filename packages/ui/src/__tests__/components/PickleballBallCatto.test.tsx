// @ccatto/ui - PickleballBallCatto Tests
import { describe, expect, it } from "vitest";
import PickleballBallCatto from "../../components/Loading/PickleballBallCatto";
import { render } from "../test-utils";

describe("PickleballBallCatto", () => {
  it("renders an SVG ball with holes", () => {
    const { container } = render(<PickleballBallCatto className="h-8 w-8" />);
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg).toBeInTheDocument();
    expect(svg.getAttribute("class")).toContain("h-8");
    // Ball circle + 7 holes = at least 8 circles.
    expect(container.querySelectorAll("circle").length).toBeGreaterThanOrEqual(8);
  });

  it("is decorative (aria-hidden) without a title", () => {
    const { container } = render(<PickleballBallCatto />);
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("exposes a title as an image when provided", () => {
    const { container } = render(<PickleballBallCatto title="Pickleball" />);
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg).toHaveAttribute("role", "img");
    expect(container.querySelector("title")?.textContent).toBe("Pickleball");
  });

  it("uses a unique gradient id per instance", () => {
    const { container } = render(
      <>
        <PickleballBallCatto />
        <PickleballBallCatto />
      </>
    );
    const grads = container.querySelectorAll("radialGradient");
    const ids = Array.from(grads).map((g) => g.id);
    expect(ids.length).toBe(2);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
