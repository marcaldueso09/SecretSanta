import { dodoProvider } from "./dodo";
import { polarProvider } from "./polar";
import { stubProvider } from "./stub";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  const name = process.env.PAYMENTS_PROVIDER ?? (process.env.NODE_ENV === "production" ? "dodo" : "stub");
  switch (name) {
    case "dodo": return dodoProvider;
    case "polar": return polarProvider;
    case "stub":
      if (process.env.NODE_ENV === "production") throw new Error("The stub payment provider is disabled in production.");
      return stubProvider;
    default: throw new Error(`Unknown payment provider: ${name}`);
  }
}
export type * from "./types";
