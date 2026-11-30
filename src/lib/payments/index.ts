import { stubProvider } from "./stub";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  const name = process.env.PAYMENTS_PROVIDER ?? "stub";
  if (name === "stub") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Payments are not configured: the stub provider is disabled in production.");
    }
    return stubProvider;
  }
  // TODO: "dodo" and "polar" implementations.
  throw new Error(`Unknown payment provider: ${name}`);
}
export type * from "./types";
