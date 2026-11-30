import { describe, expect, it } from "vitest";
import { escapeHtml, renderEmail } from "@/lib/email-templates";

const base = { preheader: "pre", heading: "Hi", paragraphs: ["p1"] };

describe("renderEmail", () => {
  it("escapes dynamic values in HTML but not in the plain text part", () => {
    const { html, text } = renderEmail({ ...base, heading: "<b>Hi</b> & co", paragraphs: ['"quoted" <script>alert(1)</script>'] }, "Secret Santa", "hi@x.co");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;b&gt;Hi&lt;/b&gt; &amp; co");
    expect(text).toContain("<b>Hi</b> & co");
  });
  it("renders the button and a pasteable link, in both formats", () => {
    const { html, text } = renderEmail({ ...base, button: { label: "Reveal", url: "https://x.test/r/abc?x=1&y=2" } }, "Secret Santa", "hi@x.co");
    expect(html).toContain('href="https://x.test/r/abc?x=1&amp;y=2"');
    expect(text).toContain("Reveal: https://x.test/r/abc?x=1&y=2");
  });
  it("drops non-http button URLs", () => {
    const { html, text } = renderEmail({ ...base, button: { label: "Go", url: "javascript:alert(1)" } }, "Secret Santa", "hi@x.co");
    expect(html).not.toContain("javascript:");
    expect(text).not.toContain("javascript:");
  });
  it("always includes the opt-out footer", () => {
    const { html, text } = renderEmail(base, "Secret Santa", "hi@x.co");
    expect(html).toContain("hi@x.co");
    expect(text).toContain("To stop emails or delete your entry, write hi@x.co");
  });
  it("escapeHtml handles quotes", () => expect(escapeHtml(`a"b'c`)).toBe("a&quot;b&#39;c"));
});
