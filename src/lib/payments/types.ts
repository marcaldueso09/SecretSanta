/**
 * Provider-agnostic payments. Dodo Payments is the planned primary, Polar the
 * backup. Nothing real is wired yet: implement this interface and register it
 * in ./index.ts.
 */
export interface CheckoutRequest {
  organizerId: string;
  organizerEmail: string;
  /** Where to send the organizer after payment. */
  returnUrl: string;
}
export interface CheckoutSession {
  url: string;
  providerRef: string;
}
export interface PaymentEvent {
  providerRef: string;
  organizerId: string;
  status: "paid" | "failed" | "refunded";
}
export interface PaymentProvider {
  readonly name: string;
  createCheckout(req: CheckoutRequest): Promise<CheckoutSession>;
  /** Verify a webhook request and turn it into a PaymentEvent (null = ignore). */
  parseWebhook(headers: Headers, rawBody: string): Promise<PaymentEvent | null>;
}
