import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { sessionStarted } from "../../data/session";
import { selectSyncLoading } from "../../store/syncSlice";
import { fetchCurrentUser, signInWithPassword, verifyEmailCode } from "./authApi";

const startSession = (authenticate) => async (input, { dispatch }) => {
  const user = await authenticate(input);
  if (user) dispatch(sessionStarted(user));
  return user;
};

export const restoreSession = createAsyncThunk("auth/restoreSession", startSession(fetchCurrentUser));
export const signIn = createAsyncThunk("auth/signIn", startSession(signInWithPassword));
export const verifySignUp = createAsyncThunk("auth/verifySignUp", verifyEmailCode);

const setUser = (state, { payload }) => {
  state.user = payload;
};

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload) setUser(state, action);
      })
      .addCase(signIn.fulfilled, setUser)
      .addCase(verifySignUp.fulfilled, setUser),
});

export const selectUser = (state) => state.auth.user;
export const selectIsSyncing = selectSyncLoading;

export default authSlice.reducer;
