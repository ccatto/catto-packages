// @ccatto/ui - RoleBadgeCatto Tests
import { describe, expect, it } from "vitest";
import RoleBadgeCatto from "../../components/Badge/RoleBadgeCatto";
import { render, screen } from "../test-utils";

describe("RoleBadgeCatto", () => {
  const cases: Array<[string, string]> = [
    ["platform_admin", "Super Admin"],
    ["admin", "Admin"],
    ["commissioner", "Commissioner"],
    ["coach", "Coach"],
    ["captain", "Captain"],
    ["user", "Member"],
  ];

  it.each(cases)("renders %s with its default label %s", (role, label) => {
    render(<RoleBadgeCatto role={role} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("renders an unknown role as a title-cased neutral badge (no crash)", () => {
    render(<RoleBadgeCatto role="referee" />);
    expect(screen.getByText("Referee")).toBeInTheDocument();
    expect(screen.getByTestId("role-badge-referee")).toBeInTheDocument();
  });

  it("title-cases multi-word unknown roles", () => {
    render(<RoleBadgeCatto role="assistant_coach" />);
    expect(screen.getByText("Assistant Coach")).toBeInTheDocument();
  });

  it("lets the app override the label (i18n)", () => {
    render(<RoleBadgeCatto role="commissioner" label="Comisionado" />);
    expect(screen.getByText("Comisionado")).toBeInTheDocument();
    expect(screen.queryByText("Commissioner")).not.toBeInTheDocument();
  });

  it("applies a default data-testid of role-badge-<role>", () => {
    render(<RoleBadgeCatto role="captain" />);
    expect(screen.getByTestId("role-badge-captain")).toBeInTheDocument();
  });

  it("honors an explicit data-testid", () => {
    render(<RoleBadgeCatto role="user" data-testid="my-role" />);
    expect(screen.getByTestId("my-role")).toBeInTheDocument();
  });

  it("passes size through to the rendered badge", () => {
    render(<RoleBadgeCatto role="admin" size="lg" />);
    // lg size maps to text-base in BadgeCatto's sizeStyles
    expect(screen.getByTestId("role-badge-admin").className).toContain(
      "text-base"
    );
  });

  it("renders as a pill (rounded-full) by default and squared when rounded=false", () => {
    const { rerender } = render(<RoleBadgeCatto role="admin" />);
    expect(screen.getByTestId("role-badge-admin").className).toContain(
      "rounded-full"
    );
    rerender(<RoleBadgeCatto role="admin" rounded={false} />);
    expect(screen.getByTestId("role-badge-admin").className).toContain(
      "rounded-md"
    );
  });
});
