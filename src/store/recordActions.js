import { storeSync } from "./syncBridge";

const withEngine = (run) => () => {
  const engine = storeSync();
  return engine ? run(engine) : null;
};

export const createRecord = (table, record, options) => withEngine((engine) => engine.create(table, record, options));

export const updateRecord = (table, id, changes, options) => withEngine((engine) => engine.update(table, id, changes, options));

export const removeRecord = (table, id, options) => withEngine((engine) => engine.remove(table, id, options));

export const runAction = (action, input, options) => withEngine((engine) => engine.call(action, input, options));

export const findRecord = (table, id) => storeSync()?.record(table, id) ?? null;

export const recordActions = (table) => ({
  added: (record) => createRecord(table, record),
  updated: ({ id, ...changes }) => updateRecord(table, id, changes),
  removed: (id, options) => removeRecord(table, id, options),
  restored: (record) => createRecord(table, record),
});
