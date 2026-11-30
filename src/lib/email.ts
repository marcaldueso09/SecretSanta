import "server-only";
import { renderEmail, type EmailContent } from "./email-templates";
import { SITE } from "./site";

/** Sends via Resend (HTML plus plain text). With no RESEND_API_KEY it logs and skips, so dev works without it. */
export async function sendEmail(to: string, subject: string, content: EmailContent) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email skipped: no RESEND_API_KEY] to=${to} subject=${subject}`);
    return false;
  }
  const { html, text } = renderEmail(content, SITE.name, SITE.contactEmail);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? `${SITE.name} <onboarding@resend.dev>`,
        to,
        subject,
        html,
        text,
        reply_to: SITE.contactEmail,
      }),
    });
    if (!res.ok) console.error("Resend error", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("Resend failed", e);
    return false;
  }
}
