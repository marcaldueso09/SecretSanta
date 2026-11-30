import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";
export const metadata = { title: "Privacy Policy" };
export default function Privacy() {
  return (
    <Prose title="Privacy Policy" updated={SITE.updated}>
      <p>We collect as little as we can. Participants never need an account.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Organizers: email address, group name, date and budget.</li>
        <li>Participants: the name the organizer enters, optionally an email, and wishlist items if you add them.</li>
        <li>Who drew whom, stored so each private link can show the right match.</li>
        <li>Payment status. We never see or store card details, our payment provider handles them.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To run the draw, show private links, and send one invite email per participant who has an email, plus the organizer link. We don't send marketing to participants and we don't sell personal data.</p>
      <h2>Who processes it</h2>
      <p>Hosting and database providers, Resend (email delivery) and Dodo Payments (payments).</p>
      <h2>Your choices</h2>
      <p>To see, correct or delete your data, or stop emails, write <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. We'll act within 30 days. Groups may be deleted some months after the exchange date.</p>
    </Prose>
  );
}
