/**
 * Secret Santa draw. Pure functions, no I/O.
 *
 * A valid draw is a permutation where nobody draws themselves, nobody draws
 * someone they are excluded from, and every person is drawn exactly once.
 * We use randomized backtracking (most-constrained giver first), so if any
 * valid draw exists we find one; if none exists we say so instead of retrying.
 */

export type Exclusion = { giver: string; receiver: string };
export type Assignments = Record<string, string>; // giverId -> receiverId

export class DrawError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DrawError";
  }
}

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function forbiddenMap(ids: readonly string[], exclusions: readonly Exclusion[]) {
  const forbidden = new Map<string, Set<string>>();
  for (const id of ids) forbidden.set(id, new Set([id])); // no self-draws
  for (const { giver, receiver } of exclusions) forbidden.get(giver)?.add(receiver);
  return forbidden;
}

export function draw(
  ids: readonly string[],
  exclusions: readonly Exclusion[] = [],
  rng: () => number = Math.random,
): Assignments {
  if (new Set(ids).size !== ids.length) throw new DrawError("Participant ids must be unique.");
  if (ids.length < 2) throw new DrawError("You need at least 2 people to draw names.");

  const forbidden = forbiddenMap(ids, exclusions);
  const options = new Map<string, string[]>();
  for (const g of ids) {
    const ok = shuffle(ids.filter((r) => !forbidden.get(g)!.has(r)), rng);
    if (ok.length === 0) throw new DrawError("Someone has no one left to give to. Loosen the exclusions.");
    options.set(g, ok);
  }

  const result: Assignments = {};
  const taken = new Set<string>();
  const remaining = new Set(ids);

  const solve = (): boolean => {
    if (remaining.size === 0) return true;
    // most constrained giver first
    let pick: string | null = null;
    let pickOpts: string[] = [];
    for (const g of remaining) {
      const opts = options.get(g)!.filter((r) => !taken.has(r));
      if (opts.length === 0) return false;
      if (pick === null || opts.length < pickOpts.length) {
        pick = g;
        pickOpts = opts;
      }
    }
    remaining.delete(pick!);
    for (const r of pickOpts) {
      result[pick!] = r;
      taken.add(r);
      if (solve()) return true;
      taken.delete(r);
    }
    delete result[pick!];
    remaining.add(pick!);
    return false;
  };

  if (!solve()) throw new DrawError("No valid draw exists with these exclusions. Loosen them and try again.");
  return result;
}

/**
 * Add one person to an existing draw without redoing everyone: pick a pair
 * A -> B, rewrite it as A -> new -> B. Only two people's matches change.
 */
export function addToDraw(
  assignments: Assignments,
  newId: string,
  exclusions: readonly Exclusion[] = [],
  rng: () => number = Math.random,
): { assignments: Assignments; changedGivers: string[] } {
  if (newId in assignments || Object.values(assignments).includes(newId)) {
    throw new DrawError("That person is already in the draw.");
  }
  const ids = [...Object.keys(assignments), newId];
  const forbidden = forbiddenMap(ids, exclusions);
  for (const giver of shuffle(Object.keys(assignments), rng)) {
    const receiver = assignments[giver];
    if (forbidden.get(giver)!.has(newId) || forbidden.get(newId)!.has(receiver)) continue;
    return {
      assignments: { ...assignments, [giver]: newId, [newId]: receiver },
      changedGivers: [giver, newId],
    };
  }
  throw new DrawError("Couldn't fit this person in without a full redraw.");
}

/** Check a draw is valid (used by tests and as a runtime safety net). */
export function isValidDraw(
  ids: readonly string[],
  assignments: Assignments,
  exclusions: readonly Exclusion[] = [],
): boolean {
  const forbidden = forbiddenMap(ids, exclusions);
  const receivers = new Set<string>();
  for (const g of ids) {
    const r = assignments[g];
    if (!r || forbidden.get(g)!.has(r) || receivers.has(r) || !ids.includes(r)) return false;
    receivers.add(r);
  }
  return receivers.size === ids.length && Object.keys(assignments).length === ids.length;
}
