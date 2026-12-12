import { createSlice } from "@reduxjs/toolkit";
import { loadUserData } from "../../store/userData";
import { SYSTEM_THEME_ID } from "../../theme/themes";

const initialState = {
  settings: { theme: SYSTEM_THEME_ID },
  profilePictureUrl: "",
  profilePictureId: "",
};

const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    themeChanged: (state, { payload }) => {
      state.settings.theme = payload;
    },
    profilePictureChanged: (state, { payload }) => {
      state.profilePictureUrl = payload.url;
      state.profilePictureId = payload.id;
    },
  },
  extraReducers: (builder) =>
    builder.addCase(loadUserData.fulfilled, (_, { payload }) => ({
      ...initialState,
      ...payload.account,
      settings: { ...initialState.settings, ...payload.account?.settings },
    })),
});

export const { themeChanged, profilePictureChanged } = accountSlice.actions;

export const selectThemePreference = (state) => state.account.settings.theme;
export const selectProfilePictureUrl = (state) => state.account.profilePictureUrl;
export const selectProfilePictureId = (state) => state.account.profilePictureId;

export default accountSlice.reducer;
