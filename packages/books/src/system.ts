import type { Engine, Row } from "@orderup/sync";

export interface SystemRow {
  table: string;
  id: string;
  values: Row;
}

export const seedSystemRows = async (engine: Engine, rows: readonly SystemRow[]): Promise<void> => {
  const tables = [...new Set(rows.map((row) => row.table))];
  for (const table of tables) {
    await engine.seed(
      table,
      rows.filter((row) => row.table === table).map((row) => ({ ...row.values, id: row.id })),
    );
  }
};
