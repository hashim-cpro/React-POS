import { createSlice } from "@reduxjs/toolkit";

const statusOf = (state) => {
  if (Object.keys(state.errors).length) return "failed";
  return state.lastSyncedAt ? "saved" : "idle";
};

const syncSlice = createSlice({
  name: "sync",
  initialState: { status: "idle", errors: {}, lastSyncedAt: null },
  reducers: {
    syncStarted: (state) => {
      state.status = "saving";
    },
    syncSucceeded: (state, { payload }) => {
      payload.keys.forEach((key) => delete state.errors[key]);
      state.lastSyncedAt = payload.at;
      state.status = statusOf(state);
    },
    syncFailed: (state, { payload }) => {
      Object.assign(state.errors, payload.errors);
      state.status = "failed";
    },
    syncReset: () => ({ status: "idle", errors: {}, lastSyncedAt: null }),
    syncRetryRequested: () => {},
  },
});

export const { syncStarted, syncSucceeded, syncFailed, syncReset, syncRetryRequested } = syncSlice.actions;

export const selectSyncStatus = (state) => state.sync.status;
export const selectSyncErrors = (state) => state.sync.errors;

export default syncSlice.reducer;
