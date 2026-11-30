import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";
export const metadata = { title: "Terms of Service" };
export default function Terms() {
  return (
    <Prose title="Terms of Service" updated={SITE.updated}>
      <p>By using {SITE.name} you agree to these terms. {SITE.name} helps you organize a gift exchange: you create a group, add names, and we assign who gives to whom.</p>
      <h2>Using the service</h2>
      <p>You must be 18 or older to organize a group, or have a parent or guardian's permission. You are responsible for the names and emails you enter and must have the right to share them. Don't use the service for anything unlawful or to harass anyone.</p>
      <h2>Free and paid use</h2>
      <p>Groups of up to 6 people are free. A one-time unlock (currently $5 USD) removes the limit and adds exclusions and wishlists for all groups you organize with the same email. It is not a subscription and does not renew.</p>
      <h2>Payments</h2>
      <p>Payments are processed by our payment provider, Dodo Payments, which acts as merchant of record. See our <a href="/refunds">Refund Policy</a>.</p>
      <h2>Private links</h2>
      <p>Anyone with a private link can see that person's match, so share links only with the intended person. Organizer links control the group, keep yours private.</p>
      <h2>Availability and liability</h2>
      <p>The service is provided as is. We don't guarantee uninterrupted availability and aren't responsible for gifts, exchanges or events between participants. Our total liability is limited to the amount you paid us.</p>
      <h2>Changes and contact</h2>
      <p>We may update these terms and will change the date above. Questions: <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.</p>
    </Prose>
  );
}
