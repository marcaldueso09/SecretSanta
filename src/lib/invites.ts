import "server-only";
import { sendEmail } from "./email";
import { loadGroupByAdmin } from "./groups";
import { SITE } from "./site";

export async function sendOrganizerLink(adminToken: string) {
  const d = await loadGroupByAdmin(adminToken);
  if (!d) return;
  await sendEmail(d.org.email, `Your organizer link for ${d.group.name}`, `Here's your private dashboard for "${d.group.name}". Keep it to yourself:\n\n${SITE.baseUrl}/g/${adminToken}`);
}

/** One invite per person with an email. People without one get their link from the organizer. */
export async function sendInvites(adminToken: string, onlyParticipantIds?: string[]) {
  const d = await loadGroupByAdmin(adminToken);
  if (!d?.group.drawnAt) return;
  for (const p of d.people) {
    if (!p.email || (onlyParticipantIds && !onlyParticipantIds.includes(p.id))) continue;
    await sendEmail(
      p.email,
      `Your Secret Santa match for ${d.group.name}`,
      `Hi ${p.name}, names are drawn for "${d.group.name}"${d.group.exchangeDate ? ` (exchange on ${d.group.exchangeDate})` : ""}${d.group.budget ? `, budget ${d.group.budget}` : ""}.\n\nTap your private link to see who you're gifting. No account needed:\n${SITE.baseUrl}/r/${p.token}`,
    );
  }
}
