import { Prose } from "@/components/Prose";
import { SITE } from "@/lib/site";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (
    <Prose title="Contact" updated={SITE.updated}>
      <p>Questions, refunds, or want your data removed? Email <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. We reply within 2 business days.</p>
    </Prose>
  );
}
