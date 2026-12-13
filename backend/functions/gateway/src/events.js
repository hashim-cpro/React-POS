import { findMembership } from "./access.js";
import { recordAudit } from "./audit.js";
import { applyCreated, applyDeleted } from "./effects.js";
import { DATABASE_ID, rowPermissions, TABLE_POLICIES } from "./policy.js";

const EVENT_PATTERN = new RegExp(`^(?:databases|tablesdb)\\.${DATABASE_ID}\\.tables\\.([^.]+)\\.rows\\.([^.]+)\\.(create|update|delete)$`);

export const parseRowEvent = (event) => {
  const match = EVENT_PATTERN.exec(event ?? "");
  return match ? { tableId: match[1], rowId: match[2], action: match[3] } : null;
};

const samePermissions = (current, expected) =>
  current.length === expected.length && expected.every((permission) => current.includes(permission));

const rejectRow = async (server, { tableId, row, actorId }) => {
  await server.rows.remove(tableId, row.$id);
  await recordAudit(server, { storeId: row.storeId, actorId, action: "rejected", tableId, rowId: row.$id, data: row });
};

const onCreate = async (server, { tableId, row, actorId }) => {
  const membership = await findMembership(server, row.storeId, actorId);
  const capability = TABLE_POLICIES[tableId].create;
  if (!membership || (capability && !membership.roles.includes(capability))) return rejectRow(server, { tableId, row, actorId });
  const changes = await applyCreated(server.rows, tableId, row, actorId);
  const stamped = await server.rows.update(tableId, row.$id, { ...changes, createdBy: actorId }, rowPermissions(tableId, row.storeId));
  return recordAudit(server, { storeId: row.storeId, actorId, action: "create", tableId, rowId: row.$id, data: stamped });
};

const onUpdate = async (server, { tableId, row, actorId }) => {
  const expected = rowPermissions(tableId, row.storeId);
  if (!samePermissions(row.$permissions, expected)) await server.rows.update(tableId, row.$id, {}, expected);
  return recordAudit(server, { storeId: row.storeId, actorId, action: "update", tableId, rowId: row.$id, data: row });
};

const onDelete = async (server, { tableId, row, actorId }) => {
  await applyDeleted(server.rows, tableId, row);
  return recordAudit(server, { storeId: row.storeId, actorId, action: "delete", tableId, rowId: row.$id, data: row });
};

const handlers = { create: onCreate, update: onUpdate, delete: onDelete };

export const handleRowEvent = async (server, { event, row, actorId }) => {
  const parsed = parseRowEvent(event);
  if (!parsed || !actorId || !TABLE_POLICIES[parsed.tableId] || !row?.storeId) return { skipped: true };
  await handlers[parsed.action](server, { tableId: parsed.tableId, row, actorId });
  return { handled: `${parsed.tableId}.${parsed.action}` };
};
