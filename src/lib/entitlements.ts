/** Paywall rules in one place. Gates check the organizer's `unlocked` flag. */
export const FREE_PARTICIPANT_LIMIT = 6;
export const UNLOCK_PRICE_USD = 5;

export type Gate = { allowed: true } | { allowed: false; feature: GatedFeature };
export type GatedFeature = "participants" | "exclusions" | "wishlists";

export function canAddParticipants(currentCount: number, toAdd: number, unlocked: boolean): Gate {
  if (unlocked || currentCount + toAdd <= FREE_PARTICIPANT_LIMIT) return { allowed: true };
  return { allowed: false, feature: "participants" };
}
export function canUseExclusions(unlocked: boolean): Gate {
  return unlocked ? { allowed: true } : { allowed: false, feature: "exclusions" };
}
export function canUseWishlists(unlocked: boolean): Gate {
  return unlocked ? { allowed: true } : { allowed: false, feature: "wishlists" };
}
