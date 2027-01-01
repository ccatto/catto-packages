import { describe, expect, it, vi } from "vitest";
import { render, screen } from "../test-utils";
import MarkdownEditorCatto from "../../components/Markdown/MarkdownEditorCatto";

describe("MarkdownEditorCatto", () => {
  it("renders the textarea with its value", () => {
    render(<MarkdownEditorCatto value="# Hi" onChange={vi.fn()} />);
    expect(screen.getByRole("textbox")).toHaveValue("# Hi");
  });

  it("uses an INSET focus ring so it is not clipped flush to a container", () => {
    render(<MarkdownEditorCatto value="" onChange={vi.fn()} />);
    const textarea = screen.getByRole("textbox");
    expect(textarea.className).toContain("focus:ring-inset");
    expect(textarea.className).toContain("focus:ring-2");
  });
});
