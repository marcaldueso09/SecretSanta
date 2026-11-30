import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentEvent, PaymentProvider } from "./types";

const HOSTS = { test: "https://test.dodopayments.com", live: "https://live.dodopayments.com" };

/** Standard Webhooks verification (what Dodo uses). Exported for tests. */
export function verifyStandardWebhook(secret: string, headers: Headers, rawBody: string, now = Date.now()): void {
  const id = headers.get("webhook-id");
  const ts = headers.get("webhook-timestamp");
  const sigHeader = headers.get("webhook-signature");
  if (!id || !ts || !sigHeader) throw new Error("Missing webhook headers");
  if (Math.abs(now / 1000 - Number(ts)) > 5 * 60) throw new Error("Webhook timestamp out of range");
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${rawBody}`).digest();
  const ok = sigHeader.split(" ").some((part) => {
    const [version, sig] = part.split(",");
    if (version !== "v1" || !sig) return false;
    const got = Buffer.from(sig, "base64");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
  if (!ok) throw new Error("Invalid webhook signature");
}

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

export const dodoProvider: PaymentProvider = {
  name: "dodo",

  async createCheckout({ organizerId, organizerEmail, returnUrl, cancelUrl }) {
    const mode = process.env.DODO_ENV === "live" ? "live" : "test";
    const res = await fetch(`${HOSTS[mode]}/checkouts`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env("DODO_PAYMENTS_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        product_cart: [{ product_id: env("DODO_PRODUCT_ID"), quantity: 1 }],
        customer: { email: organizerEmail },
        return_url: returnUrl,
        cancel_url: cancelUrl,
        metadata: { organizer_id: organizerId },
      }),
    });
    if (!res.ok) throw new Error(`Dodo checkout failed (${res.status})`);
    const json = (await res.json()) as { session_id: string; checkout_url: string | null };
    if (!json.checkout_url) throw new Error("Dodo returned no checkout_url");
    return { url: json.checkout_url, providerRef: json.session_id };
  },

  async parseWebhook(headers, rawBody): Promise<PaymentEvent | null> {
    verifyStandardWebhook(env("DODO_PAYMENTS_WEBHOOK_KEY"), headers, rawBody);
    const evt = JSON.parse(rawBody) as {
      type: string;
      data?: { payment_id?: string; metadata?: Record<string, unknown>; customer?: { email?: string } };
    };
    const status = evt.type === "payment.succeeded" ? "paid" : evt.type === "payment.failed" ? "failed" : evt.type === "refund.succeeded" ? "refunded" : null;
    if (!status) return null;
    const meta = evt.data?.metadata?.organizer_id;
    return {
      eventId: headers.get("webhook-id")!,
      providerRef: evt.data?.payment_id ?? headers.get("webhook-id")!,
      status,
      organizerId: typeof meta === "string" ? meta : undefined,
      customerEmail: evt.data?.customer?.email,
    };
  },
};
