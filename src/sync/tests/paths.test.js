import { describe, expect, it } from "vitest";
import { SyncGuardError } from "../errors";
import { applyPaths, assertPreserved, diffPaths } from "../paths";
import { createRandom } from "./random";

const KEYS = ["a", "b", "c", "d"];

const randomValue = (random, depth) => {
  const kind = random.int(depth > 2 ? 3 : 5);
  if (kind === 0) return random.int(5);
  if (kind === 1) return random.pick(["x", "y", "z"]);
  if (kind === 2) return random.chance(0.5) ? null : random.chance(0.5);
  if (kind === 3) return Array.from({ length: random.int(4) }, () => random.pick(["p", "q", "r", "s"]));
  return randomDoc(random, depth + 1);
};

const randomDoc = (random, depth = 0) => Object.fromEntries(KEYS.filter(() => random.chance(0.6)).map((key) => [key, randomValue(random, depth)]));

const SEEDS = Array.from({ length: 300 }, (_, index) => index + 1);

describe("path diffs", () => {
  it.each(SEEDS)("rebuilds any document exactly from its diff (seed %i)", (seed) => {
    const random = createRandom(seed);
    const before = randomDoc(random);
    const after = randomDoc(random);
    expect(applyPaths(before, diffPaths(before, after))).toEqual(after);
  });

  it("finds nothing to change between equal documents", () => {
    expect(diffPaths({ a: { b: [1, 2] } }, { a: { b: [1, 2] } })).toEqual([]);
  });

  it("uses set-union ops for unordered lists and a plain set when order matters", () => {
    expect(diffPaths({ list: ["a", "b"] }, { list: ["a", "b", "c"] })).toEqual([{ op: "add", path: ["list"], value: "c" }]);
    expect(diffPaths({ list: ["a", "b"] }, { list: ["b", "a"] })).toEqual([{ op: "set", path: ["list"], value: ["b", "a"] }]);
  });

  it("keeps both devices' edits when they touch different settings", () => {
    const base = { theme: "dark", views: { a: 1 }, categories: ["Rent"] };
    const mine = diffPaths(base, { ...base, views: { a: 1, b: 2 }, categories: ["Rent", "Fuel"] });
    const theirs = diffPaths(base, { ...base, theme: "light", categories: ["Rent", "Food"] });
    expect(applyPaths(applyPaths(base, theirs), mine)).toEqual({ theme: "light", views: { a: 1, b: 2 }, categories: ["Rent", "Food", "Fuel"] });
  });
});

describe("erase guard", () => {
  it("refuses a save that erases settings it wasn't asked to change", () => {
    const stored = { theme: "dark", keymap: { preset: "kiosk" } };
    expect(() => assertPreserved(stored, { theme: "dark" }, [{ op: "set", path: ["views"], value: {} }])).toThrow(SyncGuardError);
  });

  it("allows saves that only change what they target", () => {
    const stored = { theme: "dark", keymap: { preset: "kiosk" } };
    const changes = [{ op: "unset", path: ["keymap"] }];
    expect(() => assertPreserved(stored, applyPaths(stored, changes), changes)).not.toThrow();
  });

  it.each(SEEDS.slice(0, 100))("never flags a genuine diff (seed %i)", (seed) => {
    const random = createRandom(seed);
    const before = randomDoc(random);
    const changes = diffPaths(before, randomDoc(random));
    expect(() => assertPreserved(before, applyPaths(before, changes), changes)).not.toThrow();
  });
});
