import { describe, expect, it } from "vitest";
import { canAddParticipants, canUseExclusions, canUseWishlists } from "@/lib/entitlements";

describe("entitlements", () => {
  it("allows up to 6 free, blocks the 7th", () => {
    expect(canAddParticipants(5, 1, false).allowed).toBe(true);
    expect(canAddParticipants(6, 1, false)).toEqual({ allowed: false, feature: "participants" });
    expect(canAddParticipants(0, 7, false).allowed).toBe(false);
  });
  it("unlocked has no limit and gets paid features", () => {
    expect(canAddParticipants(50, 10, true).allowed).toBe(true);
    expect(canUseExclusions(true).allowed).toBe(true);
    expect(canUseWishlists(true).allowed).toBe(true);
  });
  it("locks paid features when not unlocked", () => {
    expect(canUseExclusions(false)).toEqual({ allowed: false, feature: "exclusions" });
    expect(canUseWishlists(false)).toEqual({ allowed: false, feature: "wishlists" });
  });
});
