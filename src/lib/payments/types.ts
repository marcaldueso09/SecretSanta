/**
 * Provider-agnostic payments. Dodo Payments is primary, Polar is the backup
 * (stub). Add a provider by implementing this and registering it in ./index.ts.
 */
export interface CheckoutRequest {
  organizerId: string;
  organizerEmail: string;
  /** Where to send the organizer after payment. */
  returnUrl: string;
  cancelUrl?: string;
}
export interface CheckoutSession {
  url: string;
  providerRef: string;
}
export interface PaymentEvent {
  /** Unique per delivery/event, used for idempotency. */
  eventId: string;
  providerRef: string;
  status: "paid" | "failed" | "refunded";
  /** We put the organizer id in checkout metadata. */
  organizerId?: string;
  /** Fallback when the provider doesn't echo metadata. */
  customerEmail?: string;
}
export interface PaymentProvider {
  readonly name: string;
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /** Verify a webhook and turn it into a PaymentEvent. Throws on a bad signature; null = ignore. */
  parseWebhook(headers: Headers, rawBody: string): Promise<PaymentEvent | null>;
}
