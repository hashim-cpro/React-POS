import type { PartySummary } from "./party.ts";

export interface KhataEntry {
  party: PartySummary;
  balance: number;
}

export interface KhataTotals {
  receivable: number;
  payable: number;
}

export const khataEntries = (parties: readonly PartySummary[], balances: ReadonlyMap<string, number>): KhataEntry[] =>
  parties.map((party) => ({ party, balance: balances.get(party.id) ?? 0 }));

export const matchesQuery = (party: PartySummary, query: string): boolean => {
  const needle = query.trim().toLowerCase();
  return !needle || [party.name, party.phone, party.whatsapp, party.area].some((value) => value.toLowerCase().includes(needle));
};

export const byAmount = (first: KhataEntry, second: KhataEntry): number =>
  Math.abs(second.balance) - Math.abs(first.balance) || first.party.name.localeCompare(second.party.name);

export const khataView = (entries: readonly KhataEntry[], query: string): KhataEntry[] => entries.filter((entry) => matchesQuery(entry.party, query)).sort(byAmount);

export const khataTotals = (entries: readonly KhataEntry[]): KhataTotals => ({
  receivable: entries.reduce((total, entry) => total + Math.max(0, entry.balance), 0),
  payable: entries.reduce((total, entry) => total + Math.max(0, -entry.balance), 0),
});
