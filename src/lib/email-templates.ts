/** Pure email rendering (no I/O) so it can be unit tested. Every dynamic value is HTML-escaped. */
export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export interface EmailContent {
  preheader: string;
  heading: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  /** Small print above the standard footer. */
  note?: string;
}

const C = { paper: "#FBF7F0", green: "#1F4D3A", berry: "#C8374B", ink: "#1D2B24", gold: "#E9B44C" };

export function renderEmail(c: EmailContent, brand: string, contact: string): { html: string; text: string } {
  const safeUrl = c.button && /^https?:\/\//i.test(c.button.url) ? c.button.url : null;
  const footer = `You got this because someone entered your email in ${brand}. We only send what you see here, no marketing. To stop emails or delete your entry, write ${contact}.`;

  const html = `<!doctype html>
<html lang="en"><body style="margin:0;padding:0;background:${C.paper};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(c.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};"><tr><td align="center" style="padding:24px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;">
<tr><td style="padding:28px 24px 8px;font-family:Georgia,serif;font-size:14px;font-weight:bold;color:${C.berry};">${escapeHtml(brand)}</td></tr>
<tr><td style="padding:0 24px 8px;font-family:Georgia,serif;font-size:24px;line-height:1.25;font-weight:bold;color:${C.green};">${escapeHtml(c.heading)}</td></tr>
${c.paragraphs.map((p) => `<tr><td style="padding:6px 24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:${C.ink};">${escapeHtml(p)}</td></tr>`).join("\n")}
${safeUrl ? `<tr><td style="padding:18px 24px 8px;"><a href="${escapeHtml(safeUrl)}" style="display:inline-block;background:${C.berry};color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;text-decoration:none;padding:14px 28px;border-radius:999px;">${escapeHtml(c.button!.label)}</a></td></tr>
<tr><td style="padding:4px 24px 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#5b6b63;word-break:break-all;">Or paste this link: ${escapeHtml(safeUrl)}</td></tr>` : ""}
${c.note ? `<tr><td style="padding:8px 24px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.4;color:#5b6b63;">${escapeHtml(c.note)}</td></tr>` : ""}
<tr><td style="padding:20px 24px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#8a948e;border-top:1px solid #eee7d8;">${escapeHtml(footer)}</td></tr>
</table></td></tr></table></body></html>`;

  const text = [c.heading, "", ...c.paragraphs, ...(safeUrl ? ["", `${c.button!.label}: ${safeUrl}`] : []), ...(c.note ? ["", c.note] : []), "", "--", footer].join("\n");
  return { html, text };
}
