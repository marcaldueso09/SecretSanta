import type { PaymentProvider } from "./types";

/** Dev-only. "Checkout" is a local page that marks the organizer unlocked. */
export const stubProvider: PaymentProvider = {
  name: "stub",
  async createCheckout({ organizerId, returnUrl }) {
    const u = new URL("/api/dev-checkout", process.env.APP_URL ?? "http://localhost:3000");
    u.searchParams.set("organizer", organizerId);
    u.searchParams.set("return", returnUrl);
    return { url: u.toString(), providerRef: `stub_${organizerId}` };
  },
  async parseWebhook() {
    return null;
  },
};
