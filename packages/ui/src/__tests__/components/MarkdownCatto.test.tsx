// @ccatto/ui - MarkdownCatto Tests
import { describe, expect, it } from "vitest";
import MarkdownCatto from "../../components/Markdown/MarkdownCatto";
import MarkdownEditorCatto from "../../components/Markdown/MarkdownEditorCatto";
import { fireEvent, render, screen } from "../test-utils";

describe("MarkdownCatto", () => {
  it("renders headings", () => {
    const { container } = render(
      <MarkdownCatto content={"# Title\n\n## Subtitle"} />
    );
    expect(container.querySelector("h1")?.textContent).toBe("Title");
    expect(container.querySelector("h2")?.textContent).toBe("Subtitle");
  });

  it("renders nested lists", () => {
    const { container } = render(
      <MarkdownCatto content={"- a\n  - b\n  - c"} />
    );
    const outer = container.querySelector("ul");
    expect(outer).toBeInTheDocument();
    // The first item contains a nested <ul>.
    expect(outer?.querySelector("ul")).toBeInTheDocument();
  });

  it("renders a GFM table wrapped in an overflow-x-auto container", () => {
    const md = ["| A | B |", "| - | - |", "| 1 | 2 |"].join("\n");
    const { container } = render(<MarkdownCatto content={md} />);
    const table = container.querySelector("table");
    expect(table).toBeInTheDocument();
    // The wrapper around the table must allow horizontal scroll on mobile.
    const wrapper = table?.parentElement as HTMLElement;
    expect(wrapper.className).toContain("overflow-x-auto");
    expect(container.querySelectorAll("th").length).toBe(2);
    expect(container.querySelectorAll("td").length).toBe(2);
  });

  it("renders links with target=_blank and rel=noopener noreferrer", () => {
    const { container } = render(
      <MarkdownCatto content={"[site](https://example.com)"} />
    );
    const a = container.querySelector("a") as HTMLAnchorElement;
    expect(a).toBeInTheDocument();
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.getAttribute("target")).toBe("_blank");
  });

  it("does NOT execute raw HTML (untrusted-safe)", () => {
    const { container } = render(
      <MarkdownCatto
        content={'<img src=x onerror="alert(1)">\n\n<script>alert(2)</script>'}
      />
    );
    // Raw HTML is not parsed into live elements.
    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(container.querySelector("script")).not.toBeInTheDocument();
  });

  it("applies the size class to the wrapper", () => {
    const { container } = render(<MarkdownCatto content="hi" size="lg" />);
    expect((container.firstChild as HTMLElement).className).toContain("text-lg");
  });

  it("renders inline code and code blocks", () => {
    const { container } = render(
      <MarkdownCatto content={"`inline`\n\n```\nblock\n```"} />
    );
    expect(container.querySelector("code")).toBeInTheDocument();
    expect(container.querySelector("pre")).toBeInTheDocument();
  });
});

describe("MarkdownEditorCatto", () => {
  it("edits via the textarea and previews the parsed output", () => {
    let value = "# Hello";
    const { container, rerender } = render(
      <MarkdownEditorCatto value={value} onChange={(v) => (value = v)} />
    );
    // Starts in edit mode with a textarea.
    const textarea = container.querySelector("textarea") as HTMLTextAreaElement;
    expect(textarea.value).toBe("# Hello");

    fireEvent.change(textarea, { target: { value: "## Changed" } });
    expect(value).toBe("## Changed");

    // Switch to Preview -> MarkdownCatto renders the heading.
    rerender(
      <MarkdownEditorCatto value={value} onChange={(v) => (value = v)} />
    );
    fireEvent.click(screen.getByRole("tab", { name: "Preview" }));
    expect(container.querySelector("h2")?.textContent).toBe("Changed");
  });
});
