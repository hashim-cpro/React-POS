import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  profilePictureUrl: "",
  profilePictureId: "",
};

const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    profilePictureChanged: (state, { payload }) => {
      state.profilePictureUrl = payload.url;
      state.profilePictureId = payload.id;
    },
    accountLoaded: (_, { payload }) => ({ ...initialState, ...payload }),
  },
});

export const { profilePictureChanged, accountLoaded } = accountSlice.actions;

export const selectProfilePictureUrl = (state) => state.account.profilePictureUrl;
export const selectProfilePictureId = (state) => state.account.profilePictureId;

export default accountSlice.reducer;
