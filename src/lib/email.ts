import "server-only";
import { SITE } from "./site";

/** Sends via Resend. With no RESEND_API_KEY it logs and skips, so dev works without it. */
export async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email skipped: no RESEND_API_KEY] to=${to} subject=${subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? `${SITE.name} <onboarding@resend.dev>`,
        to,
        subject,
        text: `${text}\n\n--\nYou got this because someone entered your email in ${SITE.name}. We only send this one invite. To stop emails or delete your entry, reply to this message or write ${SITE.contactEmail}.`,
        reply_to: SITE.contactEmail,
      }),
    });
    if (!res.ok) console.error("Resend error", res.status);
    return res.ok;
  } catch (e) {
    console.error("Resend failed", e);
    return false;
  }
}
