import { Query, type TablesDB } from "node-appwrite";

export type Value = string | number | boolean | null;
export type Row = Record<string, Value>;

export interface Write {
  table: string;
  row: Row;
  action: "create" | "update";
}

export interface DocumentStore {
  byIds(table: string, ids: readonly string[]): Promise<Row[]>;
  where(table: string, column: string, values: readonly Value[]): Promise<Row[]>;
  all(table: string): Promise<Row[]>;
  commit(writes: readonly Write[]): Promise<void>;
}

const PAGE = 100;

const chunks = <T>(values: readonly T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(values.length / size) }, (_, position) => values.slice(position * size, position * size + size));

export const fromAppwrite = (row: Record<string, unknown>): Row =>
  Object.fromEntries(
    Object.entries(row)
      .filter(([key]) => !key.startsWith("$"))
      .map(([key, value]) => [key, (value ?? null) as Value])
      .concat([["id", String(row["$id"])]]),
  );

const toData = ({ id: _id, ...data }: Row): Row => data;

export const createAppwriteStore = (tables: TablesDB, databaseId: string): DocumentStore => {
  const list = async (table: string, queries: string[]): Promise<Row[]> => {
    const found: Row[] = [];
    let cursor: string | undefined;
    for (;;) {
      const page = await tables.listRows({
        databaseId,
        tableId: table,
        queries: [...queries, Query.limit(PAGE), ...(cursor ? [Query.cursorAfter(cursor)] : [])],
      });
      found.push(...page.rows.map((row) => fromAppwrite(row)));
      const last = page.rows.at(-1);
      if (page.rows.length < PAGE || !last) return found;
      cursor = last.$id;
    }
  };

  const where = async (table: string, column: string, values: readonly Value[]) =>
    (await Promise.all(chunks(values, PAGE).map((part) => list(table, [Query.equal(column, part.map(String))])))).flat();

  return {
    byIds: (table, ids) => where(table, "$id", ids),
    where,
    all: (table) => list(table, []),
    async commit(writes) {
      const transaction = await tables.createTransaction();
      try {
        for (const write of writes) {
          const target = { databaseId, tableId: write.table, rowId: String(write.row["id"]), data: toData(write.row), transactionId: transaction.$id };
          if (write.action === "create") await tables.createRow(target);
          else await tables.updateRow(target);
        }
        await tables.updateTransaction({ transactionId: transaction.$id, commit: true });
      } catch (problem) {
        await tables.updateTransaction({ transactionId: transaction.$id, rollback: true }).catch(() => undefined);
        throw problem;
      }
    },
  };
};

export const createMemoryStore = (seed: Record<string, Row[]> = {}): DocumentStore & { tables: Map<string, Map<string, Row>> } => {
  const data = new Map(Object.entries(seed).map(([table, rows]) => [table, new Map(rows.map((row) => [String(row["id"]), row]))]));
  const rowsOf = (table: string) => [...(data.get(table)?.values() ?? [])];
  return {
    tables: data,
    byIds: async (table, ids) => rowsOf(table).filter((row) => ids.includes(String(row["id"]))),
    where: async (table, column, values) => rowsOf(table).filter((row) => values.includes(row[column] ?? null)),
    all: async (table) => rowsOf(table),
    async commit(writes) {
      const duplicate = writes.find((write) => write.action === "create" && data.get(write.table)?.has(String(write.row["id"])));
      if (duplicate) throw Object.assign(new Error(`${duplicate.table} ${String(duplicate.row["id"])} already exists`), { code: 409 });
      for (const write of writes) {
        const rows = data.get(write.table) ?? new Map<string, Row>();
        const previous = rows.get(String(write.row["id"])) ?? {};
        rows.set(String(write.row["id"]), { ...previous, ...write.row });
        data.set(write.table, rows);
      }
    },
  };
};
