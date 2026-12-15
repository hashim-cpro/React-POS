import { createSlice } from "@reduxjs/toolkit";

const NO_ISSUES = [];

const initialState = { phase: "idle", pending: 0, sending: false, refreshing: false, paused: null, connected: false, loadError: null, lastError: null, lastSavedAt: null, syncedAt: null, nextRetryAt: null, issues: NO_ISSUES };

const syncSlice = createSlice({
  name: "sync",
  initialState,
  reducers: {
    syncStatusChanged: (_, { payload }) => payload,
    syncStopped: () => initialState,
  },
});

export const { syncStatusChanged, syncStopped } = syncSlice.actions;

export const selectSyncStatus = (state) => state.sync;
export const selectSyncIssues = (state) => state.sync.issues;

export default syncSlice.reducer;
