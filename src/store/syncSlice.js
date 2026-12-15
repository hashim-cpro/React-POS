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
  },
});

export const { syncStarted, syncSucceeded, syncFailed } = syncSlice.actions;

export const selectSyncStatus = (state) => state.sync.status;

export default syncSlice.reducer;
