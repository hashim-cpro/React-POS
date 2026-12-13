import { createSlice } from "@reduxjs/toolkit";
import createId from "../lib/id";
import { rowDropped, rowReceived, storeDataLoaded } from "./remoteActions";
import { syncedTables, tablesOfSlice } from "./syncedTables";

const upsert = (records, record) => {
  const index = records.findIndex((entry) => entry.id === record.id);
  if (index === -1) records.unshift(record);
  else records[index] = record;
};

export default function createRecordsSlice({ name, field, idPrefix, initialState = {}, reducers = {}, extraReducers = () => {} }) {
  const baseState = { [field]: [], ...initialState };
  const now = () => new Date().toISOString();
  const ownTables = tablesOfSlice(name);
  const ownField = (tableId) => syncedTables[tableId]?.slice === name && syncedTables[tableId].field;

  return createSlice({
    name,
    initialState: baseState,
    reducers: {
      added: {
        reducer: (state, { payload }) => {
          state[field].unshift(payload);
        },
        prepare: (record) => ({ payload: { ...record, id: createId(idPrefix), createdAt: now() } }),
      },
      restored: (state, { payload }) => {
        state[field].unshift(payload);
      },
      updated: (state, { payload }) => {
        const index = state[field].findIndex((record) => record.id === payload.id);
        if (index !== -1) state[field][index] = { ...state[field][index], ...payload, updatedAt: now() };
      },
      removed: (state, { payload: id }) => {
        state[field] = state[field].filter((record) => record.id !== id);
      },
      ...reducers,
    },
    extraReducers: (builder) => {
      builder
        .addCase(storeDataLoaded, (state, { payload }) => {
          ownTables.forEach(([tableId, entry]) => {
            state[entry.field] = payload[tableId] ?? [];
          });
        })
        .addCase(rowReceived, (state, { payload: { tableId, record } }) => {
          const target = ownField(tableId);
          if (target) upsert((state[target] ??= []), record);
        })
        .addCase(rowDropped, (state, { payload: { tableId, id } }) => {
          const target = ownField(tableId);
          if (target) state[target] = (state[target] ?? []).filter((record) => record.id !== id);
        });
      extraReducers(builder);
    },
  });
}
