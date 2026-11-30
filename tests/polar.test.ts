import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { polarProvider } from "@/lib/payments/polar";

const raw = Buffer.from("polar-test-secret-bytes");
const secret = `whsec_${raw.toString("base64")}`;

function signed(body: string, id = "evt_p1", ts = Math.floor(Date.now() / 1000)) {
  const sig = createHmac("sha256", raw).update(`${id}.${ts}.${body}`).digest("base64");
  return new Headers({ "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": `v1,${sig}` });
}

// Minimal order shape: the SDK only checks the envelope, we read id/status/metadata/customer.
const order = (status: string, extra = {}) => ({ id: "ord_1", status, metadata: { organizer_id: "org-1" }, customer: { email: "a@b.co" }, ...extra });
const body = (type: string, data: unknown) => JSON.stringify({ type, timestamp: new Date().toISOString(), api_version: "2026-10", data });

describe("polar parseWebhook", () => {
  beforeEach(() => { process.env.POLAR_WEBHOOK_SECRET = secret; });
  afterEach(() => { delete process.env.POLAR_WEBHOOK_SECRET; });

  it("maps order.paid to a paid event", async () => {
    const b = body("order.paid", order("paid"));
    expect(await polarProvider.parseWebhook(signed(b), b)).toEqual({
      eventId: "evt_p1", providerRef: "ord_1", status: "paid", organizerId: "org-1", customerEmail: "a@b.co",
    });
  });
  it("maps a full refund to refunded and ignores partial refunds", async () => {
    const full = body("order.refunded", order("refunded"));
    expect(await polarProvider.parseWebhook(signed(full), full)).toMatchObject({ status: "refunded", organizerId: "org-1" });
    const part = body("order.refunded", order("partially_refunded"));
    expect(await polarProvider.parseWebhook(signed(part), part)).toBeNull();
  });
  it("rejects a bad signature", async () => {
    const b = body("order.paid", order("paid"));
    await expect(polarProvider.parseWebhook(signed(b + " "), b)).rejects.toThrow();
  });
});
