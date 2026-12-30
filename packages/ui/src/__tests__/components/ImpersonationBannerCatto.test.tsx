import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "../test-utils";
import { ImpersonationBannerCatto } from "../../components/Impersonation";

describe("ImpersonationBannerCatto", () => {
  it("shows who is being viewed and is a status region", () => {
    render(<ImpersonationBannerCatto userName="Jane Doe" onExit={vi.fn()} />);
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("calls onExit when the Exit button is clicked", () => {
    const onExit = vi.fn();
    render(<ImpersonationBannerCatto userName="Jane" onExit={onExit} />);
    fireEvent.click(
      screen.getByRole("button", { name: /exit impersonation/i }),
    );
    expect(onExit).toHaveBeenCalledTimes(1);
  });

  it("supports a custom message and a custom exit label", () => {
    render(
      <ImpersonationBannerCatto
        userName="Jane"
        onExit={vi.fn()}
        message="Support session active"
        exitLabel="Leave"
      />,
    );
    expect(screen.getByText("Support session active")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /leave impersonation/i }),
    ).toBeInTheDocument();
  });

  it("anchors to the requested edge via inline style", () => {
    render(
      <ImpersonationBannerCatto
        userName="Jane"
        onExit={vi.fn()}
        position="bottom"
        offset={56}
      />,
    );
    const bar = screen.getByRole("status");
    // offset + safe-area inset are composed on the bottom edge.
    expect(bar.style.bottom).toContain("56px");
  });
});
