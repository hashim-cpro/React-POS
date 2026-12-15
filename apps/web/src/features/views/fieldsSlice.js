import { createSelector, createSlice } from "@reduxjs/toolkit";
import createId from "../../lib/id";
import { loadUserData } from "../../store/userData";

const initialState = { custom: {}, names: {} };

const fieldsSlice = createSlice({
  name: "fields",
  initialState,
  reducers: {
    fieldCreated: {
      reducer: (state, { payload }) => {
        state.custom[payload.id] = payload;
      },
      prepare: (field) => ({ payload: { ...field, id: createId("field"), createdAt: new Date().toISOString() } }),
    },
    fieldUpdated: (state, { payload: { id, ...patch } }) => {
      if (state.custom[id]) state.custom[id] = { ...state.custom[id], ...patch };
    },
    fieldRenamed: (state, { payload: { id, name } }) => {
      if (state.custom[id]) state.custom[id].name = name;
      else state.names[id] = name;
    },
    fieldDeleted: (state, { payload: id }) => {
      if (state.custom[id]) state.custom[id].deletedAt = new Date().toISOString();
    },
    fieldRestored: (state, { payload: id }) => {
      if (state.custom[id]) delete state.custom[id].deletedAt;
    },
  },
  extraReducers: (builder) =>
    builder.addCase(loadUserData.fulfilled, (state, { payload }) => (payload.fields ? { ...initialState, ...payload.fields } : state)),
});

export const { fieldCreated, fieldUpdated, fieldRenamed, fieldDeleted, fieldRestored } = fieldsSlice.actions;

const selectFieldsState = (state) => state.fields;

export const selectFieldNames = (state) => selectFieldsState(state).names;

export const selectCustomFields = createSelector([selectFieldsState], (fields) => Object.values(fields.custom));

export const selectDeletedFields = createSelector([selectCustomFields], (fields) => fields.filter((field) => field.deletedAt));

export default fieldsSlice.reducer;
