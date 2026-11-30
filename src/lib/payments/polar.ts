import type { PaymentProvider } from "./types";

/** Backup provider. Not implemented: fill in createCheckout/parseWebhook if Dodo falls through. */
export const polarProvider: PaymentProvider = {
  name: "polar",
  async createCheckout() {
    throw new Error("Polar adapter is not implemented yet");
  },
  async parseWebhook() {
    throw new Error("Polar adapter is not implemented yet");
  },
};
