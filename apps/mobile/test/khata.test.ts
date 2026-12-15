import { describe, expect, it } from "vitest";
import { khataEntries, khataTotals, khataView } from "../src/lib/khata.ts";
import { party } from "./fixtures.ts";

const parties = [
  party({ id: "a", name: "Ali Autos", phone: "0321-5550000", area: "Saddar" }),
  party({ id: "b", name: "Bilal Traders", area: "Plaza" }),
  party({ id: "c", name: "City Motors", area: "Saddar" }),
];
const entries = khataEntries(parties, new Map([["a", 50_000], ["b", -300_000]]));

describe("khata list", () => {
  it("sorts by the size of the balance, either side, then by name", () => {
    expect(khataView(entries, "").map((entry) => [entry.party.id, entry.balance])).toEqual([
      ["b", -300_000],
      ["a", 50_000],
      ["c", 0],
    ]);
  });

  it("searches name, phone and area", () => {
    expect(khataView(entries, "saddar").map((entry) => entry.party.id)).toEqual(["a", "c"]);
    expect(khataView(entries, "5550000").map((entry) => entry.party.id)).toEqual(["a"]);
    expect(khataView(entries, "  BILAL ").map((entry) => entry.party.id)).toEqual(["b"]);
  });

  it("totals what is receivable and payable", () => {
    expect(khataTotals(entries)).toEqual({ receivable: 50_000, payable: 300_000 });
  });
});
