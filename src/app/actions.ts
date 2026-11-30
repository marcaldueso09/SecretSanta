"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { addPerson, addWishlistItem, createGroup, deleteWishlistItem, DrawError, GateError, loadGroupByAdmin, removePerson, runDraw, setExclusions, toggleReserve } from "@/lib/groups";
import { getPaymentProvider } from "@/lib/payments";
import { sendInvites, sendOrganizerLink } from "@/lib/invites";

export type FormState = { error?: string; gate?: string } | undefined;

const createSchema = z.object({
  organizerEmail: z.string().email("Enter your email so we can give you a dashboard link."),
  name: z.string().trim().min(1, "Give your group a name.").max(80),
  exchangeDate: z.string().optional(),
  budget: z.string().max(40).optional(),
  people: z.string(),
});

export async function createGroupAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = createSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  let people: { name: string; email?: string }[] = [];
  try {
    const raw = z.array(z.object({ name: z.string().trim().min(1).max(60), email: z.string().trim().email().optional().or(z.literal("")) })).parse(JSON.parse(parsed.data.people));
    people = raw.map((p) => ({ name: p.name, email: p.email || undefined }));
  } catch {
    return { error: "Check the names and emails. Each person needs a name, and emails must look like name@example.com." };
  }
  if (people.length < 2) return { error: "Add at least 2 people." };
  let token: string;
  try {
    const { group } = await createGroup({ ...parsed.data, people });
    token = group.adminToken;
    await sendOrganizerLink(token);
  } catch (e) {
    if (e instanceof DrawError) return { error: e.message };
    throw e;
  }
  // The draw happens on the dashboard, after the organizer has had the chance to set exclusions.
  redirect(`/g/${token}`);
}

export async function addPersonAction(token: string, _: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Enter a name." };
  try {
    const p = await addPerson(token, name, String(form.get("email") ?? ""));
    await sendInvites(token, [p.id]);
  } catch (e) {
    if (e instanceof GateError) return { error: "Free groups are limited to 6 people.", gate: e.feature };
    if (e instanceof DrawError) return { error: e.message };
    throw e;
  }
  redirect(`/g/${token}`);
}

export async function removePersonAction(token: string, participantId: string) {
  await removePerson(token, participantId);
  redirect(`/g/${token}`);
}

export async function drawAction(token: string, _: FormState, form: FormData): Promise<FormState> {
  const meId = String(form.get("me") ?? "");
  if (!meId) return { error: "Pick which one you are first, so you can see your own match." };
  const data = await loadGroupByAdmin(token);
  const me = data?.people.find((p) => p.id === meId);
  if (!me) return { error: "Pick which one you are from the list." };
  try {
    await runDraw(token);
    await sendInvites(token);
  } catch (e) {
    if (e instanceof GateError) return { error: "This group is over the free limit of 6 people. Unlock to draw.", gate: e.feature };
    if (e instanceof DrawError) return { error: e.message };
    throw e;
  }
  // Straight to the organizer's own reveal page. Everyone else gets their link from the dashboard.
  redirect(`/r/${me.token}?org=${encodeURIComponent(token)}`);
}

export async function saveExclusionsAction(token: string, _: FormState, form: FormData): Promise<FormState> {
  const pairs = form.getAll("pair").map((v) => String(v).split(":")).filter((p) => p.length === 2).map(([giverId, receiverId]) => ({ giverId, receiverId }));
  try {
    await setExclusions(token, pairs);
  } catch (e) {
    if (e instanceof GateError) return { error: "Exclusions are part of the unlock.", gate: e.feature };
    throw e;
  }
  redirect(`/g/${token}`);
}

export async function startUnlockAction(token: string, _: FormState): Promise<FormState> {
  let url: string;
  try {
    const data = await loadGroupByAdmin(token);
    if (!data) return { error: "We couldn't find this group." };
    const base = process.env.APP_URL ?? "http://localhost:3000";
    const session = await getPaymentProvider().createCheckout({
      organizerId: data.org.id,
      organizerEmail: data.org.email,
      returnUrl: `${base}/g/${token}?paid=1`,
      cancelUrl: `${base}/g/${token}`,
    });
    url = session.url;
  } catch (e) {
    console.error("Unlock checkout failed:", e);
    const msg = e instanceof Error ? e.message : "";
    return {
      error: /is not set|not configured|disabled in production|Unknown payment provider/.test(msg)
        ? "Payments aren't set up on this site yet, so the unlock can't be bought right now."
        : "We couldn't open checkout. Please try again in a moment, or contact us if it keeps happening.",
    };
  }
  redirect(url);
}

export async function addWishlistAction(token: string, _: FormState, form: FormData): Promise<FormState> {
  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "What would you like?" };
  try {
    await addWishlistItem(token, { title, url: String(form.get("url") ?? ""), note: String(form.get("note") ?? "") });
  } catch (e) {
    if (e instanceof GateError) return { error: "Wishlists are locked for this group.", gate: e.feature };
    throw e;
  }
  redirect(`/r/${token}/wishlist`);
}
export async function deleteWishlistAction(token: string, itemId: string) {
  await deleteWishlistItem(token, itemId);
  redirect(`/r/${token}/wishlist`);
}
export async function reserveAction(token: string, itemId: string) {
  await toggleReserve(token, itemId);
  redirect(`/r/${token}/wishlist`);
}
