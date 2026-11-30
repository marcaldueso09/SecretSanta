import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { dodoProvider, verifyStandardWebhook } from "@/lib/payments/dodo";

const secretRaw = Buffer.from("super-secret-key-bytes");
const secret = `whsec_${secretRaw.toString("base64")}`;

function signed(body: string, ts = Math.floor(Date.now() / 1000), id = "evt_1") {
  const sig = createHmac("sha256", secretRaw).update(`${id}.${ts}.${body}`).digest("base64");
  return new Headers({ "webhook-id": id, "webhook-timestamp": String(ts), "webhook-signature": `v1,${sig}` });
}

describe("standard webhook verification", () => {
  const body = JSON.stringify({ type: "payment.succeeded" });
  it("accepts a valid signature", () => {
    expect(() => verifyStandardWebhook(secret, signed(body), body)).not.toThrow();
  });
  it("accepts when one of several signatures matches", () => {
    const h = signed(body);
    h.set("webhook-signature", `v1,AAAA ${h.get("webhook-signature")}`);
    expect(() => verifyStandardWebhook(secret, h, body)).not.toThrow();
  });
  it("rejects a tampered body", () => {
    expect(() => verifyStandardWebhook(secret, signed(body), body + " ")).toThrow();
  });
  it("rejects old timestamps and missing headers", () => {
    expect(() => verifyStandardWebhook(secret, signed(body, Math.floor(Date.now() / 1000) - 3600), body)).toThrow();
    expect(() => verifyStandardWebhook(secret, new Headers(), body)).toThrow();
  });
});

describe("dodo parseWebhook", () => {
  afterEach(() => delete process.env.DODO_PAYMENTS_WEBHOOK_KEY);
  it("maps payment.succeeded to a paid event with organizer id", async () => {
    process.env.DODO_PAYMENTS_WEBHOOK_KEY = secret;
    const body = JSON.stringify({ type: "payment.succeeded", data: { payment_id: "pay_1", metadata: { organizer_id: "org-1" }, customer: { email: "a@b.co" } } });
    expect(await dodoProvider.parseWebhook(signed(body), body)).toMatchObject({ status: "paid", organizerId: "org-1", providerRef: "pay_1", customerEmail: "a@b.co", eventId: "evt_1" });
  });
  it("ignores unrelated events", async () => {
    process.env.DODO_PAYMENTS_WEBHOOK_KEY = secret;
    const body = JSON.stringify({ type: "dispute.opened", data: {} });
    expect(await dodoProvider.parseWebhook(signed(body), body)).toBeNull();
  });
});
