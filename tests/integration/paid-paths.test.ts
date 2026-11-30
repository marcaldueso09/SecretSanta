/**
 * End-to-end check of the paywall and the paid features, against a real Postgres.
 * Skipped unless TEST_DATABASE_URL is set. Usage:
 *   createdb santa_test && DATABASE_URL=postgres://.../santa_test npm run db:push
 *   TEST_DATABASE_URL=postgres://.../santa_test npm run test:integration
 */
import { beforeAll, describe, expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("paywall and paid features (real database)", () => {
  let g: typeof import("@/lib/groups");
  const run = `${Date.now()}`; // webhook event ids are unique forever, so each run needs its own
  const email = `it-${run}@example.test`;
  const names = ["Ana", "Ben", "Cleo", "Dan", "Eve", "Fay", "Gus"];
  let adminToken: string;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    g = await import("@/lib/groups");
    const { group } = await g.createGroup({ organizerEmail: email, name: "IT swap", people: names.map((name) => ({ name })) });
    adminToken = group.adminToken;
  });

  const load = () => g.loadGroupByAdmin(adminToken).then((d) => d!);
  const pay = (eventId: string, status: "paid" | "refunded" = "paid") =>
    g.applyPaymentEvent("test", { eventId, providerRef: `ref_${eventId}`, status, customerEmail: email });

  it("locked: drawing 7 people, exclusions and wishlists are all blocked", async () => {
    await expect(g.runDraw(adminToken)).rejects.toBeInstanceOf(g.GateError);
    const d = await load();
    await expect(g.setExclusions(adminToken, [{ giverId: d.people[0].id, receiverId: d.people[1].id }])).rejects.toBeInstanceOf(g.GateError);
    await expect(g.addWishlistItem(d.people[0].token, { title: "Socks" })).rejects.toBeInstanceOf(g.GateError);
    expect(d.org.unlocked).toBe(false);
  });

  it("a paid webhook unlocks, and replaying it is harmless", async () => {
    await pay(`evt-paid-${run}`);
    await pay(`evt-paid-${run}`);
    expect((await load()).org.unlocked).toBe(true);
  });

  it("unlocked: exclusions are honored by the draw of all 7", async () => {
    const d = await load();
    const [ana, ben] = d.people;
    // Ana may only draw Ben: exclude everyone else for her
    const pairs = d.people.filter((p) => p.id !== ana.id && p.id !== ben.id).map((p) => ({ giverId: ana.id, receiverId: p.id }));
    await g.setExclusions(adminToken, pairs);
    await g.runDraw(adminToken);
    const after = await load();
    expect(after.group.drawnAt).not.toBeNull();
    expect(after.people.find((p) => p.id === ana.id)!.givesToId).toBe(ben.id);
    const receivers = after.people.map((p) => p.givesToId);
    expect(new Set(receivers).size).toBe(7); // everyone drawn exactly once
    expect(after.people.every((p) => p.givesToId !== p.id)).toBe(true); // nobody drew themselves
  });

  it("unlocked: wishlists work and reservations stay with the buyer", async () => {
    const d = await load();
    const owner = d.people[1]; // Ben, drawn by Ana
    const giver = d.people.find((p) => p.givesToId === owner.id)!;
    await g.addWishlistItem(owner.token, { title: "Wool socks", url: "example.com/socks", note: "size M" });
    const [item] = await g.wishlistFor(owner.id);
    expect(item.url).toBe("https://example.com/socks");
    await g.toggleReserve(giver.token, item.id);
    expect((await g.wishlistFor(owner.id))[0].reservedById).toBe(giver.id);
    // someone who did not draw the owner cannot reserve for them
    const stranger = d.people.find((p) => p.id !== giver.id && p.id !== owner.id && p.givesToId !== owner.id)!;
    await g.toggleReserve(stranger.token, item.id);
    expect((await g.wishlistFor(owner.id))[0].reservedById).toBe(giver.id);
    // javascript: links are dropped
    await g.addWishlistItem(owner.token, { title: "Bad", url: "javascript:alert(1)" });
    expect((await g.wishlistFor(owner.id)).find((i) => i.title === "Bad")!.url).toBeNull();
  });

  it("unlocked: a person added after the draw only changes two matches", async () => {
    const before = Object.fromEntries((await load()).people.map((p) => [p.id, p.givesToId]));
    const added = await g.addPerson(adminToken, "Hal");
    const after = (await load()).people;
    const changed = after.filter((p) => p.id in before && before[p.id] !== p.givesToId);
    expect(changed.length).toBe(1); // exactly one existing giver now draws Hal
    expect(after.find((p) => p.id === added.id)!.givesToId).toBeTruthy();
    expect(new Set(after.map((p) => p.givesToId)).size).toBe(8);
  });

  it("a full refund locks everything again", async () => {
    await pay(`evt-refund-${run}`, "refunded");
    expect((await load()).org.unlocked).toBe(false);
    const d = await load();
    await expect(g.addPerson(adminToken, "Ivy")).rejects.toBeInstanceOf(g.GateError);
    await expect(g.addWishlistItem(d.people[0].token, { title: "Late" })).rejects.toBeInstanceOf(g.GateError);
  });
});
