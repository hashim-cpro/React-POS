import { createSlice } from "@reduxjs/toolkit";
import { storeDataChanged, storeSwitched } from "./remoteActions";
import { tablesOfSlice } from "./syncedTables";

export default function createRecordsSlice({ name, initialState = {}, reducers = {}, extraReducers = () => {} }) {
  const ownTables = tablesOfSlice(name);
  const emptyRecords = () => Object.fromEntries(ownTables.map(([, entry]) => [entry.field, []]));

  return createSlice({
    name,
    initialState: { ...emptyRecords(), ...initialState },
    reducers,
    extraReducers: (builder) => {
      builder
        .addCase(storeSwitched, (state) => {
          Object.assign(state, emptyRecords());
        })
        .addCase(storeDataChanged, (state, { payload }) => {
          ownTables.forEach(([tableId, entry]) => {
            if (payload[tableId]) state[entry.field] = payload[tableId];
          });
        });
      extraReducers(builder);
    },
  });
}
