import { createSlice } from "@reduxjs/toolkit";
import createId from "../../lib/id";
import { loadUserData } from "../sync/syncEngine";

export default function createRecordsSlice({ name, field, idPrefix, initialState = {}, reducers = {} }) {
  const baseState = { [field]: [], ...initialState };
  const now = () => new Date().toISOString();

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
    extraReducers: (builder) =>
      builder.addCase(loadUserData.fulfilled, (_, { payload }) => ({ ...baseState, ...payload[name] })),
  });
}
