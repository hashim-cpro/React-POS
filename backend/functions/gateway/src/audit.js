import { serverPermissions } from "./policy.js";

const SNAPSHOT_LIMIT = 16000;

const snapshot = (data) => {
  if (data == null) return null;
  const visible = Object.fromEntries(Object.entries(data).filter(([key]) => !key.startsWith("$") || key === "$id"));
  return JSON.stringify(visible).slice(0, SNAPSHOT_LIMIT);
};

export const recordAudit = ({ rows }, { storeId, actorId, action, tableId, rowId, data }) =>
  rows.create(
    "audit_log",
    { storeId, at: new Date().toISOString(), actorId: actorId ?? null, action, tableId, rowId: rowId ?? null, data: snapshot(data) },
    serverPermissions(storeId, "audit_view")
  );
