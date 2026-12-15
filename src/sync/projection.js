import { decodeRow } from "./codec";
import { applyEffects } from "./effects";
import { applyPaths } from "./paths";

const newestFirst = (a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""));

const groupByRow = (entries) => {
  const groups = new Map();
  entries.forEach((entry) => groups.set(entry.rowId, [...(groups.get(entry.rowId) ?? []), entry]));
  return groups;
};

const effectEntries = (effects) => [...effects.deltas, ...effects.patches];

export const createProjector = () => {
  const decoded = new WeakMap();

  const decode = (table, row) => {
    if (!decoded.has(row)) decoded.set(row, decodeRow(table, row));
    return decoded.get(row);
  };

  const applyOp = (records, op) => {
    if (op.kind === "create") records.set(op.rowId, { ...op.record, id: op.rowId, createdAt: op.record.createdAt ?? op.at });
    if (op.kind === "patch" && records.has(op.rowId)) records.set(op.rowId, { ...records.get(op.rowId), ...op.changes });
    if (op.kind === "delete") records.delete(op.rowId);
  };

  const projectTable = (table, rows, ops, effects) => {
    const records = new Map();
    rows.forEach((row, id) => records.set(id, decode(table, row)));
    ops.filter((op) => op.table === table).forEach((op) => applyOp(records, op));
    const entries = effects.flatMap(effectEntries).filter((entry) => entry.table === table);
    groupByRow(entries).forEach((rowEntries, rowId) => {
      if (records.has(rowId)) records.set(rowId, applyEffects(records.get(rowId), rowEntries));
    });
    return [...records.values()].sort(newestFirst);
  };

  const projectDoc = (doc, base, ops) =>
    ops.filter((op) => op.kind === "doc" && op.doc === doc).reduce((current, op) => applyPaths(current, op.changes), base ?? {});

  return { projectTable, projectDoc };
};
