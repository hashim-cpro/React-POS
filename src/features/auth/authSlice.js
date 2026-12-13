import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { userPrefsLoaded } from "../../store/remoteActions";
import { startAccountSync } from "../../store/syncBridge";
import { loadStores } from "../stores/storeSession";
import { fetchCurrentUser, signInWithPassword, signInWithPin, verifyEmailCode } from "./authApi";

const startSession = (authenticate) => async (input, { dispatch }) => {
  const user = await authenticate(input);
  if (!user) return null;
  const { prefs, storeId, ...profile } = user;
  dispatch(signedIn(profile));
  dispatch(userPrefsLoaded(prefs ?? {}));
  startAccountSync(profile.id);
  dispatch(loadStores(storeId));
  return profile;
};

export const restoreSession = createAsyncThunk("auth/restoreSession", startSession(fetchCurrentUser));
export const signIn = createAsyncThunk("auth/signIn", startSession(signInWithPassword));
export const signInStaff = createAsyncThunk("auth/signInStaff", startSession(signInWithPin));
export const verifySignUp = createAsyncThunk("auth/verifySignUp", startSession(verifyEmailCode));

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, checked: false },
  reducers: {
    signedIn: (state, { payload }) => {
      state.user = payload;
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(restoreSession.fulfilled, (state) => {
        state.checked = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.checked = true;
      }),
});

const { signedIn } = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectSessionChecked = (state) => state.auth.checked;

export default authSlice.reducer;
