import { createSlice } from "@reduxjs/toolkit";

const statusOf = (engineStatus) => {
  if (engineStatus.syncing || engineStatus.pending > 0) return engineStatus.online ? "saving" : "pending";
  if (engineStatus.lastError) return "failed";
  return engineStatus.lastSyncedAt ? "saved" : "idle";
};

const syncSlice = createSlice({
  name: "sync",
  initialState: { status: "idle", pending: 0, loading: false, lastError: null },
  reducers: {
    syncStatusChanged: (state, { payload }) => {
      state.status = statusOf(payload);
      state.pending = payload.pending;
      state.loading = payload.syncing && !payload.lastSyncedAt;
      state.lastError = payload.lastError;
    },
    syncFailed: (state, { payload }) => {
      state.status = "failed";
      state.lastError = payload ?? null;
    },
  },
});

export const { syncStatusChanged, syncFailed } = syncSlice.actions;

export const selectSyncStatus = (state) => state.sync.status;
export const selectSyncLoading = (state) => state.sync.loading;
export const selectSyncError = (state) => state.sync.lastError;

export default syncSlice.reducer;
