import { createSlice } from "@reduxjs/toolkit";
import { userPrefsLoaded } from "../../store/remoteActions";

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
  },
  extraReducers: (builder) =>
    builder.addCase(userPrefsLoaded, (_, { payload }) => ({
      profilePictureUrl: payload.account?.profilePictureUrl ?? "",
      profilePictureId: payload.account?.profilePictureId ?? "",
    })),
});

export const { profilePictureChanged } = accountSlice.actions;

export const selectProfilePictureUrl = (state) => state.account.profilePictureUrl;
export const selectProfilePictureId = (state) => state.account.profilePictureId;

export default accountSlice.reducer;
