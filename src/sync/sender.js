import { encodeCreate, encodePatch, parseLeftover } from "./codec";
import { classifyError, FAILURE } from "./errors";
import { applyPaths, assertPreserved } from "./paths";

const isMissing = (error) => classifyError(error).kind === FAILURE.notFound;

const isDuplicate = (error) => classifyError(error).kind === FAILURE.conflict;

const createRow = async ({ transport, scope, permissionsFor }, op) => {
  const data = { ...encodeCreate(op.table, op.record), storeId: scope.storeId };
  try {
    return { row: await transport.create(op.table, op.rowId, data, permissionsFor(op.table, scope.storeId)) };
  } catch (error) {
    if (!isDuplicate(error)) throw error;
    const existing = await transport.get(op.table, op.rowId);
    if (existing?.storeId !== scope.storeId) throw error;
    return { row: existing };
  }
};

const patchRow = async ({ transport }, op) => {
  const draft = encodePatch(op.table, op.changes);
  const stored = draft.touchesLeftover ? parseLeftover(op.table, await transport.get(op.table, op.rowId)) : undefined;
  const { data } = encodePatch(op.table, op.changes, stored);
  if (!Object.keys(data).length) return { row: null };
  return { row: await transport.update(op.table, op.rowId, data) };
};

const removeRow = async ({ transport }, op) => {
  try {
    await transport.remove(op.table, op.rowId);
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
  return { removed: true };
};

const callAction = async ({ transport, scope }, op) => {
  const result = await transport.call(op.action, { ...op.input, storeId: scope.storeId, requestId: op.id });
  return { result, refetch: true };
};

const saveDoc = async ({ transport, scope }, op) => {
  const stored = await transport.loadDoc(op.doc, scope);
  const next = applyPaths(stored, op.changes);
  assertPreserved(stored, next, op.changes);
  await transport.saveDoc(op.doc, next, scope);
  return { doc: next };
};

const PERFORM = { create: createRow, patch: patchRow, delete: removeRow, call: callAction, doc: saveDoc };

export const performOp = (context, op) => PERFORM[op.kind](context, op);
