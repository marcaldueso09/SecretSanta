import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db, exclusions, groups, organizers, participants, paymentEvents, wishlistItems } from "@/db";
import type { PaymentEvent } from "./payments/types";
import { addToDraw, draw, DrawError } from "./draw";
import { canAddParticipants, canUseExclusions, canUseWishlists, type GatedFeature } from "./entitlements";
import { newToken } from "./tokens";

export class GateError extends Error {
  constructor(public feature: GatedFeature) {
    super(`Locked: ${feature}`);
  }
}

export async function createGroup(input: {
  organizerEmail: string;
  name: string;
  exchangeDate?: string | null;
  budget?: string | null;
  people: { name: string; email?: string | null }[];
}) {
  const email = input.organizerEmail.trim().toLowerCase();
  const [org] = await db()
    .insert(organizers)
    .values({ email })
    .onConflictDoUpdate({ target: organizers.email, set: { email } })
    .returning();
  // No gate here: big groups can be created, the paywall hits at the draw.
  const adminToken = newToken();
  const [group] = await db()
    .insert(groups)
    .values({
      organizerId: org.id,
      adminToken,
      name: input.name.trim(),
      exchangeDate: input.exchangeDate || null,
      budget: input.budget?.trim() || null,
    })
    .returning();
  if (input.people.length) {
    await db().insert(participants).values(
      input.people.map((p) => ({
        groupId: group.id,
        name: p.name.trim(),
        email: p.email?.trim() || null,
        token: newToken(),
      })),
    );
  }
  return { group, org };
}

export async function loadGroupByAdmin(adminToken: string) {
  const [row] = await db()
    .select({ group: groups, org: organizers })
    .from(groups)
    .innerJoin(organizers, eq(groups.organizerId, organizers.id))
    .where(eq(groups.adminToken, adminToken));
  if (!row) return null;
  const people = await db()
    .select()
    .from(participants)
    .where(eq(participants.groupId, row.group.id))
    .orderBy(asc(participants.createdAt));
  const ex = await db().select().from(exclusions).where(eq(exclusions.groupId, row.group.id));
  return { ...row, people, exclusions: ex };
}

export async function addPerson(adminToken: string, name: string, email?: string | null) {
  const data = await loadGroupByAdmin(adminToken);
  if (!data) throw new Error("Group not found");
  const gate = canAddParticipants(data.people.length, 1, data.org.unlocked);
  if (!gate.allowed) throw new GateError(gate.feature);

  const [p] = await db()
    .insert(participants)
    .values({ groupId: data.group.id, name: name.trim(), email: email?.trim() || null, token: newToken() })
    .returning();

  if (data.group.drawnAt) {
    // Slot the newcomer into the existing draw: only two matches change.
    const current = Object.fromEntries(data.people.filter((x) => x.givesToId).map((x) => [x.id, x.givesToId!]));
    try {
      const { assignments, changedGivers } = addToDraw(current, p.id, data.exclusions.map(toPair));
      for (const g of changedGivers) {
        await db().update(participants).set({ givesToId: assignments[g], seenAt: null }).where(eq(participants.id, g));
      }
    } catch (e) {
      await db().delete(participants).where(eq(participants.id, p.id));
      throw e;
    }
  }
  return p;
}

export async function removePerson(adminToken: string, participantId: string) {
  const data = await loadGroupByAdmin(adminToken);
  if (!data || data.group.drawnAt) throw new Error("People can't be removed after the draw.");
  await db().delete(participants).where(and(eq(participants.id, participantId), eq(participants.groupId, data.group.id)));
}

const toPair = (e: { giverId: string; receiverId: string }) => ({ giver: e.giverId, receiver: e.receiverId });

export async function setExclusions(adminToken: string, pairs: { giverId: string; receiverId: string }[]) {
  const data = await loadGroupByAdmin(adminToken);
  if (!data) throw new Error("Group not found");
  if (data.group.drawnAt) throw new Error("Exclusions can't change after the draw.");
  const gate = canUseExclusions(data.org.unlocked);
  if (!gate.allowed) throw new GateError(gate.feature);
  const valid = new Set(data.people.map((p) => p.id));
  const clean = pairs.filter((p) => valid.has(p.giverId) && valid.has(p.receiverId) && p.giverId !== p.receiverId);
  await db().delete(exclusions).where(eq(exclusions.groupId, data.group.id));
  if (clean.length) await db().insert(exclusions).values(clean.map((p) => ({ ...p, groupId: data.group.id })));
}

export async function runDraw(adminToken: string) {
  const data = await loadGroupByAdmin(adminToken);
  if (!data) throw new Error("Group not found");
  if (data.group.drawnAt) throw new Error("Names are already drawn.");
  const gate = canAddParticipants(data.people.length, 0, data.org.unlocked);
  if (!gate.allowed) throw new GateError(gate.feature);
  // Exclusions stored while unlocked stay honored; free groups have none.
  const result = draw(data.people.map((p) => p.id), data.exclusions.map(toPair)); // throws DrawError
  for (const [giver, receiver] of Object.entries(result)) {
    await db().update(participants).set({ givesToId: receiver }).where(eq(participants.id, giver));
  }
  await db().update(groups).set({ drawnAt: new Date() }).where(eq(groups.id, data.group.id));
}
export { DrawError };

/* ---------- participant side (private link, no account) ---------- */

export async function loadByParticipantToken(token: string) {
  const [me] = await db().select().from(participants).where(eq(participants.token, token));
  if (!me) return null;
  const [row] = await db()
    .select({ group: groups, org: organizers })
    .from(groups)
    .innerJoin(organizers, eq(groups.organizerId, organizers.id))
    .where(eq(groups.id, me.groupId));
  const target = me.givesToId
    ? (await db().select().from(participants).where(eq(participants.id, me.givesToId)))[0] ?? null
    : null;
  return { me, group: row.group, unlocked: row.org.unlocked, target };
}

export async function markSeen(participantId: string) {
  await db().update(participants).set({ seenAt: new Date() }).where(eq(participants.id, participantId));
}

export async function wishlistFor(participantId: string) {
  return db().select().from(wishlistItems).where(eq(wishlistItems.participantId, participantId)).orderBy(asc(wishlistItems.position), asc(wishlistItems.createdAt));
}

async function requireWishlists(token: string) {
  const ctx = await loadByParticipantToken(token);
  if (!ctx) throw new Error("Link not found");
  const gate = canUseWishlists(ctx.unlocked);
  if (!gate.allowed) throw new GateError(gate.feature);
  return ctx;
}

export async function addWishlistItem(token: string, item: { title: string; url?: string | null; note?: string | null }) {
  const ctx = await requireWishlists(token);
  await db().insert(wishlistItems).values({
    participantId: ctx.me.id,
    title: item.title.trim(),
    url: safeUrl(item.url),
    note: item.note?.trim() || null,
  });
}

export async function deleteWishlistItem(token: string, itemId: string) {
  const ctx = await requireWishlists(token);
  await db().delete(wishlistItems).where(and(eq(wishlistItems.id, itemId), eq(wishlistItems.participantId, ctx.me.id)));
}

/** Giver toggles "I'll get this" on their target's item. Hidden from the owner. */
export async function toggleReserve(token: string, itemId: string) {
  const ctx = await requireWishlists(token);
  if (!ctx.target) return;
  const [item] = await db().select().from(wishlistItems).where(and(eq(wishlistItems.id, itemId), eq(wishlistItems.participantId, ctx.target.id)));
  if (!item) return;
  const next = item.reservedById === ctx.me.id ? null : item.reservedById ?? ctx.me.id;
  await db().update(wishlistItems).set({ reservedById: next }).where(eq(wishlistItems.id, itemId));
}

export function safeUrl(u?: string | null) {
  if (!u?.trim()) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim()}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function unlockOrganizer(organizerId: string, paymentRef: string) {
  await db().update(organizers).set({ unlocked: true, unlockedAt: new Date(), paymentRef }).where(eq(organizers.id, organizerId));
}

/** Idempotent: a repeated webhook delivery does nothing. */
export async function applyPaymentEvent(provider: string, evt: PaymentEvent) {
  let organizerId = evt.organizerId;
  if (!organizerId && evt.customerEmail) {
    const [o] = await db().select().from(organizers).where(eq(organizers.email, evt.customerEmail.trim().toLowerCase()));
    organizerId = o?.id;
  }
  const inserted = await db()
    .insert(paymentEvents)
    .values({ eventId: evt.eventId, provider, providerRef: evt.providerRef, status: evt.status, organizerId })
    .onConflictDoNothing()
    .returning();
  if (!inserted.length || !organizerId) return;
  if (evt.status === "paid") await unlockOrganizer(organizerId, evt.providerRef);
  if (evt.status === "refunded") await db().update(organizers).set({ unlocked: false }).where(eq(organizers.id, organizerId));
}
