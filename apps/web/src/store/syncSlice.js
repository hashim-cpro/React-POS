import { createSlice } from "@reduxjs/toolkit";

const syncSlice = createSlice({
  name: "sync",
  initialState: { status: "idle" },
  reducers: {
    syncStarted: (state) => {
      state.status = "saving";
    },
    syncSucceeded: (state) => {
      state.status = "saved";
    },
    syncFailed: (state) => {
      state.status = "failed";
    },
    syncRetryRequested: () => {},
  },
});

export const { syncStarted, syncSucceeded, syncFailed, syncRetryRequested } = syncSlice.actions;

export const selectSyncStatus = (state) => state.sync.status;

export default syncSlice.reducer;
