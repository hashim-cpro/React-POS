import { daysBetween } from "../dates.ts";
import { dueDateOf, type DatedAmount, type TermsByParty } from "./dueDates.ts";

export interface AgeingItem extends DatedAmount {
  remaining: number;
}

export interface AgeingBuckets {
  notDue: number;
  days0To30: number;
  days31To60: number;
  days61To90: number;
  over90: number;
  total: number;
}

export interface Ageing {
  total: AgeingBuckets;
  byParty: Record<string, AgeingBuckets>;
}

export const AGEING_BUCKETS = ["notDue", "days0To30", "days31To60", "days61To90", "over90"] as const;

export type AgeingBucket = (typeof AGEING_BUCKETS)[number];

const emptyBuckets = (): AgeingBuckets => ({ notDue: 0, days0To30: 0, days31To60: 0, days61To90: 0, over90: 0, total: 0 });

export const bucketFor = (daysOverdue: number): AgeingBucket => {
  if (daysOverdue < 0) return "notDue";
  if (daysOverdue <= 30) return "days0To30";
  if (daysOverdue <= 60) return "days31To60";
  if (daysOverdue <= 90) return "days61To90";
  return "over90";
};

const add = (buckets: AgeingBuckets, bucket: AgeingBucket, amount: number): void => {
  buckets[bucket] += amount;
  buckets.total += amount;
};

export const ageing = (items: readonly AgeingItem[], asOf: string, termsByParty: TermsByParty = {}): Ageing => {
  const result: Ageing = { total: emptyBuckets(), byParty: {} };
  items.forEach((item) => {
    const bucket = bucketFor(daysBetween(dueDateOf(item, termsByParty), asOf));
    add(result.total, bucket, item.remaining);
    if (item.partyId) add((result.byParty[item.partyId] ??= emptyBuckets()), bucket, item.remaining);
  });
  return result;
};
