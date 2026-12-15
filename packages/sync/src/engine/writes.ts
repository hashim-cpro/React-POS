import type { Row, SyncPolicy, Table } from "../manifest/index.ts";
import type { EngineContext } from "./context.ts";
import { enqueue } from "./outbox.ts";
import { markProvisional } from "./provisional.ts";
import { assertComplete, stamp } from "./stamp.ts";

export interface DocumentInput {
  table: string;
  header: Row;
  children: Record<string, Row[]>;
  derived?: Record<string, Row[]>;
}

const writable = (context: EngineContext, name: string, policies: readonly SyncPolicy[]): Table => {
  const table = context.catalog.table(name);
  if (table.origin === "server") throw new Error(`${name} is written by the server only`);
  if (!policies.includes(table.policy)) throw new Error(`${name} is a ${table.policy} table and cannot be written this way`);
  return table;
};

export const createWrites = (context: EngineContext) => {
  const { catalog, rows, storage } = context;

  const existing = async (table: Table, id: string): Promise<Row> => {
    const row = await rows.read(storage, table, id);
    if (!row) throw new Error(`${table.name} has no row ${id}`);
    return row;
  };

  const saveRecord = async (table: Table, row: Row): Promise<Row> => {
    await storage.transaction(async (tx) => {
      await rows.write(tx, table, row);
      await enqueue(tx, { tableName: table.name, rowId: String(row.id), kind: "upsert" }, context.now());
    });
    context.changed([table.name]);
    return row;
  };

  const patchRecord = async (name: string, id: string, patch: Row): Promise<Row> => {
    const table = writable(context, name, ["record"]);
    const current = await existing(table, id);
    const changes = catalog.pick(table, patch);
    return saveRecord(table, assertComplete(table, { ...current, ...changes, id, createdAt: current.createdAt ?? null, updatedAt: context.now() }));
  };

  return {
    async insert(name: string, input: Row): Promise<Row> {
      const table = writable(context, name, ["record", "append"]);
      const row = stamp(context, table, input);
      await storage.transaction(async (tx) => {
        await rows.insert(tx, table, row);
        await enqueue(tx, { tableName: table.name, rowId: String(row.id), kind: table.policy === "append" ? "create" : "upsert" }, context.now());
      });
      context.changed([table.name]);
      return row;
    },

    update: patchRecord,

    async seed(name: string, list: readonly Row[]): Promise<number> {
      const table = catalog.table(name);
      const missing: Row[] = [];
      for (const row of list) if (!(await rows.read(storage, table, String(row.id)))) missing.push(stamp(context, table, row));
      if (!missing.length) return 0;
      await storage.transaction(async (tx) => {
        for (const row of missing) await rows.write(tx, table, row);
      });
      context.changed([table.name]);
      return missing.length;
    },

    async remove(name: string, id: string): Promise<void> {
      await patchRecord(name, id, { deletedAt: context.now() });
    },

    async restore(name: string, id: string): Promise<void> {
      await patchRecord(name, id, { deletedAt: null });
    },

    async postDocument(input: DocumentInput): Promise<Row> {
      const table = writable(context, input.table, ["document"]);
      if (table.parent) throw new Error(`${table.name} is a document line, post its document instead`);
      const header = stamp(context, table, input.header);
      const children = Object.entries(input.children).map(([name, list]) => {
        const child = catalog.table(name);
        if (child.parent?.table !== table.name) throw new Error(`${name} is not a line table of ${table.name}`);
        const column = child.parent.column;
        return { table: child, rows: list.map((row) => stamp(context, child, { ...row, [column]: header.id ?? null })) };
      });
      const derived = Object.entries(input.derived ?? {}).map(([name, list]) => {
        const target = catalog.table(name);
        if (target.origin !== "server") throw new Error(`${name} is not a server table, it cannot hold derived rows`);
        return { table: target, rows: list.map((row) => stamp(context, target, row)) };
      });
      await storage.transaction(async (tx) => {
        await rows.insert(tx, table, header);
        for (const group of children) for (const row of group.rows) await rows.insert(tx, group.table, row);
        for (const group of derived) {
          for (const row of group.rows) {
            await rows.write(tx, group.table, row);
            await markProvisional(tx, { tableName: group.table.name, rowId: String(row.id) }, table.name, String(header.id));
          }
        }
        await enqueue(tx, { tableName: table.name, rowId: String(header.id), kind: "document" }, context.now());
      });
      context.changed([table.name, ...children.map((group) => group.table.name), ...derived.map((group) => group.table.name)]);
      return header;
    },
  };
};
