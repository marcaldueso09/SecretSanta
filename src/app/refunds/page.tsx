import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";
export const metadata = { title: "Refund Policy" };
export default function Refunds() {
  return (
    <Prose title="Refund Policy" updated={SITE.updated}>
      <p>The unlock is a one-time $5 USD digital purchase. If it isn't right for you, we'll refund it, no questions asked, within 14 days of purchase.</p>
      <h2>How to ask</h2>
      <p>Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> from your organizer email address. We reply within 2 business days and refunds go back to your original payment method; timing depends on your bank.</p>
      <h2>After a refund</h2>
      <p>The unlock is removed from your account. Groups you already drew stay accessible, but groups above 6 people can't be extended and exclusions and wishlists lock again.</p>
    </Prose>
  );
}
