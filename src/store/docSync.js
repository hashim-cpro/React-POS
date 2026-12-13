import { selectCan } from "../features/stores/storesSlice";
import { diffPaths, readPath } from "../sync";
import { REMOTE_ACTION_TYPES } from "./remoteActions";
import { changeDocQuietly, docValue, PREFS_DOC } from "./syncBridge";

const DOCS = [
  {
    engine: "account",
    doc: PREFS_DOC,
    select: (state) => ({ views: state.views, preferences: state.preferences, account: state.account }),
    canSave: (state) => Boolean(state.auth.user),
  },
  {
    engine: "store",
    doc: "config:fields",
    select: (state) => ({ value: state.fields }),
    canSave: (state) => Boolean(state.stores.currentId) && selectCan(state, "settings_edit"),
  },
  {
    engine: "store",
    doc: "config:expenses",
    select: (state) => ({ value: state.expenses.categories }),
    canSave: (state) => Boolean(state.stores.currentId) && selectCan(state, "settings_edit"),
  },
];

const samePart = (before, after) => Object.keys(after).every((key) => before[key] === after[key]);

const LIST_OPS = ["add", "pull"];

const seedMissingLists = (changes, stored, after) =>
  changes.flatMap((change) => {
    if (!LIST_OPS.includes(change.op) || Array.isArray(readPath(stored, change.path))) return [change];
    return readPath(after, change.path).map((value) => ({ op: "add", path: change.path, value }));
  });

const uniqueChanges = (changes) => changes.filter((change, index) => changes.findIndex((other) => JSON.stringify(other) === JSON.stringify(change)) === index);

export const docSync = (store) => (next) => (action) => {
  if (REMOTE_ACTION_TYPES.includes(action.type)) return next(action);
  const previous = store.getState();
  const result = next(action);
  const state = store.getState();
  DOCS.forEach(({ engine, doc, select, canSave }) => {
    const before = select(previous);
    const after = select(state);
    if (samePart(before, after) || !canSave(state)) return;
    changeDocQuietly(engine, doc, uniqueChanges(seedMissingLists(diffPaths(before, after), docValue(engine, doc) ?? {}, after)));
  });
  return result;
};
