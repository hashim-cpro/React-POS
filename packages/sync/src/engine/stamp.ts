import type { Row, Table } from "../manifest/index.ts";
import type { EngineContext } from "./context.ts";

const defaults = (table: Table): Row =>
  Object.fromEntries(table.columns.flatMap((column) => (column.defaultValue === undefined ? [] : [[column.name, column.defaultValue]])));

export const assertComplete = (table: Table, row: Row): Row => {
  const missing = table.columns.filter((column) => column.required && (row[column.name] === null || row[column.name] === undefined));
  if (missing.length) throw new Error(`${table.name} needs ${missing.map((column) => column.name).join(", ")}`);
  return row;
};

export const stamp = (context: EngineContext, table: Table, row: Row): Row => {
  const now = context.now();
  return assertComplete(table, {
    ...defaults(table),
    ...context.catalog.pick(table, row),
    id: typeof row.id === "string" && row.id ? row.id : context.createId(),
    createdAt: row.createdAt ?? now,
    updatedAt: now,
    createdBy: row.createdBy ?? context.device.staffId ?? null,
    deviceId: row.deviceId ?? context.device.id,
  });
};
