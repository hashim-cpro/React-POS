import type { Row } from "@orderup/sync";
import type { SeedRow } from "../seed/index.ts";

export interface SeedApi {
  upsertRows(databaseId: string, tableId: string, rows: (Row & { $id: string })[]): Promise<void>;
}

const BATCH_SIZE = 100;

const groupByTable = (rows: readonly SeedRow[]): Map<string, SeedRow[]> =>
  rows.reduce((groups, row) => groups.set(row.table, [...(groups.get(row.table) ?? []), row]), new Map<string, SeedRow[]>());

const batches = <T>(entries: readonly T[]): T[][] =>
  Array.from({ length: Math.ceil(entries.length / BATCH_SIZE) }, (_, position) => entries.slice(position * BATCH_SIZE, (position + 1) * BATCH_SIZE));

export const seedDatabase = async (api: SeedApi, databaseId: string, rows: readonly SeedRow[], log: (message: string) => void): Promise<void> => {
  for (const [table, tableRows] of groupByTable(rows)) {
    for (const batch of batches(tableRows)) await api.upsertRows(databaseId, table, batch.map((row) => ({ $id: row.id, ...row.values })));
    log(`seeded ${tableRows.length} ${table}`);
  }
};
