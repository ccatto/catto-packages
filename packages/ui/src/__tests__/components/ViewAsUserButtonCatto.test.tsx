import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "../test-utils";
import { ViewAsUserButtonCatto } from "../../components/Impersonation";

function openConfirm(userName = "Bob") {
  fireEvent.click(
    screen.getByRole("button", {
      name: new RegExp(`view as user: ${userName}`, "i"),
    }),
  );
}

describe("ViewAsUserButtonCatto", () => {
  it("opens a confirm step naming the target user", () => {
    render(<ViewAsUserButtonCatto userName="Bob" onConfirm={vi.fn()} />);
    openConfirm();
    expect(screen.getByText(/view as bob\?/i)).toBeInTheDocument();
  });

  it("confirms with the typed reason", () => {
    const onConfirm = vi.fn();
    render(<ViewAsUserButtonCatto userName="Bob" onConfirm={onConfirm} />);
    openConfirm();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "investigating a bug" },
    });
    fireEvent.click(screen.getByRole("button", { name: "View as user" }));
    expect(onConfirm).toHaveBeenCalledWith("investigating a bug");
  });

  it("confirms with undefined when no reason is given (optional)", () => {
    const onConfirm = vi.fn();
    render(<ViewAsUserButtonCatto userName="Bob" onConfirm={onConfirm} />);
    openConfirm();
    fireEvent.click(screen.getByRole("button", { name: "View as user" }));
    expect(onConfirm).toHaveBeenCalledWith(undefined);
  });

  it("requires a reason when requireReason is set", () => {
    const onConfirm = vi.fn();
    render(
      <ViewAsUserButtonCatto
        userName="Bob"
        onConfirm={onConfirm}
        requireReason
      />,
    );
    openConfirm();
    const confirmBtn = screen.getByRole("button", { name: "View as user" });
    expect(confirmBtn).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "needed" },
    });
    expect(confirmBtn).not.toBeDisabled();
    fireEvent.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledWith("needed");
  });

  it("does not confirm when cancelled", () => {
    const onConfirm = vi.fn();
    render(<ViewAsUserButtonCatto userName="Bob" onConfirm={onConfirm} />);
    openConfirm();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
