import type { Row } from "@orderup/sync";

export const SEED_TIME = "2026-01-01T00:00:00.000Z";

export interface SeedRow {
  table: string;
  id: string;
  values: Row;
}

export const seedRow = (table: string, id: string, values: Row): SeedRow => ({
  table,
  id,
  values: { createdAt: SEED_TIME, updatedAt: SEED_TIME, ...values },
});

export const seedTable =
  (table: string) =>
  (id: string, values: Row): SeedRow =>
    seedRow(table, id, values);

export const rupees = (amount: number): number => Math.round(amount * 100);
