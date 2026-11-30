import { afterEach, describe, expect, it, vi } from "vitest";
import { buildReport, scrubRoute, scrubText, sendReport } from "@/lib/error-report";

describe("scrubbing", () => {
  it("removes emails, tokens and query strings from messages", () => {
    const m = scrubText("failed for ana@example.com token=SJSfPYTBfOzJb8uisptv9CuM at https://x.test/r/abc?secret=1");
    expect(m).not.toContain("ana@example.com");
    expect(m).not.toContain("SJSfPYTBfOzJb8uisptv9CuM");
    expect(m).not.toContain("secret=1");
  });
  it("never forwards SQL or its parameters from database errors", () => {
    expect(scrubText('Failed query: select * from participants where name = $1\nparams: Ana Maria')).toBe("Database query failed");
    expect(scrubText("something\nparams: Ben")).toBe("Database query failed");
  });
  it("redacts private link tokens in routes", () => {
    expect(scrubRoute("/g/nLiergBLQei107_KtanngqCD")).toBe("/g/[token]");
    expect(scrubRoute("/r/NbF8KXlHHSPWdQWhnMGRgUFl/wishlist?x=1")).toBe("/r/[token]/wishlist");
    expect(scrubRoute("/pricing")).toBe("/pricing");
    expect(scrubRoute("/api/webhooks/payments")).toBe("/api/webhooks/payments");
  });
  it("builds a report without request data", () => {
    const err = Object.assign(new Error("boom for bob@x.co"), { digest: "123" });
    const r = buildReport(err, "/g/abcdefghijklmnopqrstuv", "test");
    expect(r).toMatchObject({ name: "Error", route: "/g/[token]", digest: "123", env: "test" });
    expect(JSON.stringify(r)).not.toContain("bob@x.co");
  });
});

describe("sendReport", () => {
  afterEach(() => vi.unstubAllGlobals());
  const report = buildReport(new Error("x"), "/new", "test");

  it("does nothing and sends nothing when no URL is configured", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await sendReport(report, undefined)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
  it("posts JSON when a URL is set and never throws on failure", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", f);
    expect(await sendReport(report, "https://hooks.test/x")).toBe(true);
    expect(f).toHaveBeenCalledOnce();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect(await sendReport(report, "https://hooks.test/x")).toBe(false);
  });
});
