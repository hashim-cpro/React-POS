import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { loadUserData } from "../../../engine";
import { fetchCurrentUser, signInWithPassword, verifyEmailCode } from "../../../engine";

const startSession = (authenticate) => async (input, { dispatch }) => {
  const user = await authenticate(input);
  if (user) dispatch(loadUserData(user.id));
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
  initialState: { user: null, syncing: false, dataLoaded: false },
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.payload) setUser(state, action);
      })
      .addCase(signIn.fulfilled, setUser)
      .addCase(verifySignUp.fulfilled, (state, action) => {
        setUser(state, action);
        state.dataLoaded = true;
      })
      .addCase(loadUserData.pending, (state) => {
        state.syncing = true;
      })
      .addCase(loadUserData.fulfilled, (state) => {
        state.syncing = false;
        state.dataLoaded = true;
      })
      .addCase(loadUserData.rejected, (state) => {
        state.syncing = false;
      }),
});

export const selectUser = (state) => state.auth.user;
export const selectIsSyncing = (state) => state.auth.syncing;

export default authSlice.reducer;
