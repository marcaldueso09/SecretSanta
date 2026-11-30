import "server-only";
import { sendEmail } from "./email";
import { loadGroupByAdmin } from "./groups";
import { SITE } from "./site";

export async function sendOrganizerLink(adminToken: string) {
  const d = await loadGroupByAdmin(adminToken);
  if (!d) return;
  await sendEmail(d.org.email, `Your organizer link for ${d.group.name}`, {
    preheader: "Your private dashboard link. Keep it to yourself.",
    heading: `${d.group.name} is set up`,
    paragraphs: [
      "This is your private organizer dashboard. From there you draw the names and send everyone their link.",
      "Anyone with this link can manage the group, so don't share it. You can't see who drew whom, that stays a surprise.",
    ],
    button: { label: "Open my dashboard", url: `${SITE.baseUrl}/g/${adminToken}` },
  });
}

/** One invite per person with an email. People without one get their link from the organizer. */
export async function sendInvites(adminToken: string, onlyParticipantIds?: string[]) {
  const d = await loadGroupByAdmin(adminToken);
  if (!d?.group.drawnAt) return;
  const details = [d.group.exchangeDate && `Exchange date: ${d.group.exchangeDate}`, d.group.budget && `Budget: ${d.group.budget}`].filter(Boolean) as string[];
  for (const p of d.people) {
    if (!p.email || (onlyParticipantIds && !onlyParticipantIds.includes(p.id))) continue;
    await sendEmail(p.email, `Your Secret Santa match for ${d.group.name}`, {
      preheader: "Tap your private link to see who you're gifting.",
      heading: `Hi ${p.name}, names are drawn!`,
      paragraphs: [
        `${d.group.name} has drawn names. Tap the button to see who you're giving a gift to. No account needed.`,
        ...details,
      ],
      button: { label: "Reveal my match", url: `${SITE.baseUrl}/r/${p.token}` },
      note: "This link is just for you. Anyone who has it can see your match, so don't forward it.",
    });
  }
}
