import { createSlice } from "@reduxjs/toolkit";
import { loadAppearance } from "../../theme/appearance";

const appearanceSlice = createSlice({
  name: "appearance",
  initialState: loadAppearance,
  reducers: {
    appearanceChanged: (state, { payload }) => ({ ...state, ...payload }),
    textAreaChanged: (state, { payload: { area, size } }) => {
      state.textAreas[area] = size;
    },
  },
});

export const { appearanceChanged, textAreaChanged } = appearanceSlice.actions;

export const selectAppearance = (state) => state.appearance;

export default appearanceSlice.reducer;
