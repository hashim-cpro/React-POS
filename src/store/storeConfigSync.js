import { selectCan } from "../features/stores/storesSlice";
import { createDocumentSync } from "./documentSync";
import { enqueue } from "./outbox";
import { storeConfigLoaded } from "./remoteActions";

const sentData = new Set();

export const STORE_CONFIG_KEYS = ["fields", "expenses"];

const selectParts = (state) => ({ fields: state.fields, expenses: state.expenses.categories });

export const configRowId = (key, storeId) => `${key}_${storeId}`;

export const isOwnConfigEcho = (row) => sentData.has(row.data);

export const parseConfig = (rows) =>
  Object.fromEntries(STORE_CONFIG_KEYS.map((key) => {
    const row = rows.find((entry) => entry.key === key);
    try {
      return [key, row ? JSON.parse(row.data) : null];
    } catch {
      return [key, null];
    }
  }));

export const storeConfigSync = createDocumentSync({
  selectParts,
  canSave: (state) => Boolean(state.stores.currentId) && selectCan(state, "settings_edit"),
  ignored: [storeConfigLoaded.type],
  save: (keys, parts, state) =>
    keys.forEach((key) => {
      const data = JSON.stringify(parts[key]);
      sentData.add(data);
      enqueue({ kind: "put", tableId: "store_config", id: configRowId(key, state.stores.currentId), data: { key, data } });
    }),
});
