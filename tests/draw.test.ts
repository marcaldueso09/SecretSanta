import { describe, expect, it } from "vitest";
import { addToDraw, draw, DrawError, isValidDraw } from "@/lib/draw";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

// small seeded rng so failures are reproducible
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe("draw", () => {
  it("never draws yourself and covers everyone exactly once", () => {
    for (let n = 2; n <= 30; n++) {
      for (let s = 0; s < 20; s++) {
        const people = ids(n);
        const a = draw(people, [], seeded(n * 100 + s));
        expect(isValidDraw(people, a)).toBe(true);
      }
    }
  });

  it("two people swap", () => {
    expect(draw(["a", "b"])).toEqual({ a: "b", b: "a" });
  });

  it("respects exclusions", () => {
    const people = ids(6);
    const ex = [
      { giver: "p0", receiver: "p1" },
      { giver: "p1", receiver: "p0" },
      { giver: "p2", receiver: "p3" },
    ];
    for (let s = 0; s < 200; s++) {
      const a = draw(people, ex, seeded(s));
      expect(isValidDraw(people, a, ex)).toBe(true);
      expect(a.p0).not.toBe("p1");
      expect(a.p2).not.toBe("p3");
    }
  });

  it("finds the only solution when exclusions force it", () => {
    // 3 people: a can't give to b, b can't give to c, c can't give to a -> a->c, c->b, b->a
    const ex = [
      { giver: "a", receiver: "b" },
      { giver: "b", receiver: "c" },
      { giver: "c", receiver: "a" },
    ];
    expect(draw(["a", "b", "c"], ex)).toEqual({ a: "c", c: "b", b: "a" });
  });

  it("reports impossible draws instead of looping", () => {
    const ex = [
      { giver: "a", receiver: "b" },
      { giver: "a", receiver: "c" },
    ];
    expect(() => draw(["a", "b", "c"], ex)).toThrow(DrawError);
    // hall-violation: b and c can only both give to a
    const ex2 = [
      { giver: "b", receiver: "c" },
      { giver: "c", receiver: "b" },
      { giver: "a", receiver: "c" },
    ];
    expect(() => draw(["a", "b", "c"], ex2)).toThrow(DrawError);
  });

  it("rejects fewer than 2 people and duplicate ids", () => {
    expect(() => draw(["a"])).toThrow(DrawError);
    expect(() => draw(["a", "a"])).toThrow(DrawError);
  });

  it("is not always the same result", () => {
    const seen = new Set<string>();
    for (let s = 0; s < 50; s++) seen.add(JSON.stringify(draw(ids(6), [], seeded(s))));
    expect(seen.size).toBeGreaterThan(10);
  });
});

describe("addToDraw", () => {
  it("adds a person changing only two matches", () => {
    const people = ids(5);
    const before = draw(people);
    const { assignments, changedGivers } = addToDraw(before, "new");
    expect(isValidDraw([...people, "new"], assignments)).toBe(true);
    const changed = Object.keys(assignments).filter((g) => before[g] !== assignments[g]);
    expect(changed.sort()).toEqual([...changedGivers].sort());
    expect(changed.length).toBe(2);
  });

  it("respects exclusions for the new person", () => {
    const people = ["a", "b", "c"];
    const before = draw(people);
    const ex = [{ giver: "new", receiver: "a" }, { giver: "a", receiver: "new" }];
    for (let s = 0; s < 50; s++) {
      const { assignments } = addToDraw(before, "new", ex, seeded(s));
      expect(isValidDraw([...people, "new"], assignments, ex)).toBe(true);
    }
  });

  it("throws if the person is already drawn", () => {
    expect(() => addToDraw({ a: "b", b: "a" }, "a")).toThrow(DrawError);
  });
});
