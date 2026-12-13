import { SyncGuardError } from "./errors";

export const PATH_OPS = { set: "set", unset: "unset", add: "add", pull: "pull" };

export const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const isPrimitive = (value) => value === null || typeof value !== "object";

const isPrimitiveList = (value) => Array.isArray(value) && value.every(isPrimitive);

export const deepEqual = (a, b) => {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((value, index) => deepEqual(value, b[index]));
  if (!isPlainObject(a) || !isPlainObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && deepEqual(a[key], b[key]));
};

export const readPath = (doc, path) => path.reduce((value, key) => (isPlainObject(value) ? value[key] : undefined), doc);

const withChild = (node, key, child) => {
  const copy = { ...(isPlainObject(node) ? node : {}) };
  if (child === undefined) delete copy[key];
  else copy[key] = child;
  return copy;
};

const updateAt = (node, path, update) => {
  if (!path.length) return update(node);
  const [key, ...rest] = path;
  const current = isPlainObject(node) ? node[key] : undefined;
  return withChild(node, key, updateAt(current, rest, update));
};

const listOf = (value) => (Array.isArray(value) ? value : []);

const APPLY = {
  [PATH_OPS.set]: (op) => () => op.value,
  [PATH_OPS.unset]: () => () => undefined,
  [PATH_OPS.add]: (op) => (current) => (listOf(current).some((entry) => deepEqual(entry, op.value)) ? listOf(current) : [...listOf(current), op.value]),
  [PATH_OPS.pull]: (op) => (current) => listOf(current).filter((entry) => !deepEqual(entry, op.value)),
};

export const applyPaths = (doc, ops) => ops.reduce((current, op) => updateAt(current, op.path, APPLY[op.op](op)), isPlainObject(doc) ? doc : {});

const listChanges = (path, before, after) => {
  const added = after.filter((value) => !before.includes(value)).map((value) => ({ op: PATH_OPS.add, path, value }));
  const pulled = before.filter((value) => !after.includes(value)).map((value) => ({ op: PATH_OPS.pull, path, value }));
  const ops = [...added, ...pulled];
  const result = ops.reduce((list, op) => APPLY[op.op](op)(list), before);
  return deepEqual(result, after) ? ops : [{ op: PATH_OPS.set, path, value: after }];
};

export const diffPaths = (before, after, path = []) => {
  if (deepEqual(before, after)) return [];
  if (after === undefined) return [{ op: PATH_OPS.unset, path }];
  if (isPlainObject(before) && isPlainObject(after)) {
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
    return keys.flatMap((key) => diffPaths(before[key], after[key], [...path, key]));
  }
  if (path.length && isPrimitiveList(before) && isPrimitiveList(after)) return listChanges(path, before, after);
  return [{ op: PATH_OPS.set, path, value: after }];
};

const leafPaths = (value, path = []) =>
  isPlainObject(value) && Object.keys(value).length ? Object.entries(value).flatMap(([key, child]) => leafPaths(child, [...path, key])) : [path];

const startsWith = (path, prefix) => prefix.length <= path.length && prefix.every((key, index) => path[index] === key);

const touchedBy = (path, ops) => ops.some((op) => startsWith(path, op.path) || startsWith(op.path, path));

export const assertPreserved = (before, after, ops) => {
  const lost = leafPaths(before).filter((path) => path.length && !touchedBy(path, ops) && !deepEqual(readPath(before, path), readPath(after, path)));
  if (lost.length) throw new SyncGuardError(`Refused a save that would have erased ${lost.map((path) => path.join(".")).join(", ")}.`);
};

export const isPathOp = (op) => isPlainObject(op) && op.op in PATH_OPS && Array.isArray(op.path) && op.path.every((key) => typeof key === "string");
