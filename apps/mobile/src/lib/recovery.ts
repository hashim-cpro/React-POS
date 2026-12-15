import { AGEING_BUCKETS, bucketFor, daysBetween, type AgeingBucket, type UnpaidDocument } from "@orderup/domain";
import type { PartySummary } from "./party.ts";

export type Buckets = Record<AgeingBucket, number>;

export interface RecoveryInput {
  party: PartySummary;
  balance: number;
  documents: readonly UnpaidDocument[];
}

export interface RecoveryEntry {
  party: PartySummary;
  balance: number;
  buckets: Buckets;
  overdue: number;
  oldestOverdueDays: number;
}

export const BUCKET_LABELS: Record<AgeingBucket, string> = { notDue: "Not due", days0To30: "0–30", days31To60: "31–60", days61To90: "61–90", over90: "90+" };

const OWED_TO_US_TABLES: ReadonlySet<string> = new Set(["sales", "purchase_returns", "opening_balances", "instalment_dues"]);

const emptyBuckets = (): Buckets => ({ notDue: 0, days0To30: 0, days31To60: 0, days61To90: 0, over90: 0 });

const bucketsOf = (documents: readonly UnpaidDocument[], asOf: string): Buckets =>
  documents.reduce((buckets, document) => {
    buckets[bucketFor(daysBetween(document.dueOn, asOf))] += document.remaining;
    return buckets;
  }, emptyBuckets());

export const recoveryEntry = ({ party, balance, documents }: RecoveryInput, asOf: string): RecoveryEntry => {
  const owed = documents.filter((document) => OWED_TO_US_TABLES.has(document.targetTable));
  const overdue = owed.filter((document) => document.overdueDays > 0);
  return {
    party,
    balance,
    buckets: bucketsOf(owed, asOf),
    overdue: overdue.reduce((total, document) => total + document.remaining, 0),
    oldestOverdueDays: Math.max(0, ...overdue.map((document) => document.overdueDays)),
  };
};

const mostOverdueFirst = (first: RecoveryEntry, second: RecoveryEntry): number =>
  second.oldestOverdueDays - first.oldestOverdueDays || second.overdue - first.overdue || second.balance - first.balance;

export const recoveryList = (inputs: readonly RecoveryInput[], asOf: string): RecoveryEntry[] =>
  inputs.filter((input) => input.balance > 0).map((input) => recoveryEntry(input, asOf)).sort(mostOverdueFirst);

export const totalBuckets = (entries: readonly RecoveryEntry[]): Buckets =>
  entries.reduce((total, entry) => {
    AGEING_BUCKETS.forEach((bucket) => {
      total[bucket] += entry.buckets[bucket];
    });
    return total;
  }, emptyBuckets());
