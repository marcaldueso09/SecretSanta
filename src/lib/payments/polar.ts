import { createPolar, webhooks } from "@polar-sh/sdk/2026-10";
import type { PaymentEvent, PaymentProvider } from "./types";

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set`);
  return v;
}

/**
 * Polar adapter (official @polar-sh/sdk). The checkout carries our organizer id
 * in metadata, which Polar copies onto the resulting order, and we match on it
 * (falling back to the customer's email) when `order.paid` arrives.
 */
export const polarProvider: PaymentProvider = {
  name: "polar",

  async createCheckout({ organizerId, organizerEmail, returnUrl, cancelUrl }) {
    const polar = createPolar({
      accessToken: env("POLAR_ACCESS_TOKEN"),
      environment: process.env.POLAR_ENV === "production" ? "production" : "sandbox",
    });
    const checkout = await polar.checkouts.create({
      products: [env("POLAR_PRODUCT_ID")],
      customer_email: organizerEmail,
      external_customer_id: organizerId,
      metadata: { organizer_id: organizerId },
      success_url: returnUrl,
      return_url: cancelUrl ?? returnUrl,
    });
    return { url: checkout.url, providerRef: checkout.id };
  },

  async parseWebhook(headers, rawBody): Promise<PaymentEvent | null> {
    const plain: Record<string, string> = {};
    headers.forEach((v, k) => (plain[k] = v));
    let evt;
    try {
      evt = await webhooks.validateEvent(rawBody, plain, env("POLAR_WEBHOOK_SECRET"));
    } catch (e) {
      if (e instanceof webhooks.PolarWebhookUnknownTypeError) return null; // validly signed, not an event we know
      throw e; // bad signature -> route answers 401
    }
    const eventId = headers.get("webhook-id");
    if (!eventId) throw new Error("Missing webhook-id");

    if (evt.type !== "order.paid" && evt.type !== "order.refunded") return null;
    const order = evt.data;
    let status: PaymentEvent["status"];
    if (evt.type === "order.paid") {
      status = order.status === "paid" ? "paid" : "failed";
    } else {
      // Only a full refund takes the unlock away. Partial refunds are ignored.
      if (order.status !== "refunded") return null;
      status = "refunded";
    }
    const meta = order.metadata?.organizer_id;
    return {
      eventId,
      providerRef: order.id,
      status,
      organizerId: typeof meta === "string" ? meta : undefined,
      customerEmail: order.customer?.email ?? undefined,
    };
  },
};
