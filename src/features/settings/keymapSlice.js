import { createSelector, createSlice } from "@reduxjs/toolkit";
import { kioskShortcuts } from "../../app/shortcuts";
import { userPrefsLoaded } from "../../store/remoteActions";

export const KEYMAP_PRESETS = [
  { value: "browser", label: "Browser" },
  { value: "kiosk", label: "Kiosk / desktop app" },
];

const PRESET_BINDINGS = { browser: {}, kiosk: kioskShortcuts };

const DEFAULT_FOCUS = { typeToSearch: true, returnFocus: true, enterCharges: false, undoSeconds: 10 };

const initialState = { preset: "browser", overrides: {}, focus: DEFAULT_FOCUS };

const keymapSlice = createSlice({
  name: "keymap",
  initialState,
  reducers: {
    keymapPresetChanged: (state, { payload }) => {
      state.preset = payload;
    },
    shortcutRemapped: (state, { payload: { id, combo, replaces } }) => {
      state.overrides[id] = combo;
      if (replaces) state.overrides[replaces] = "";
    },
    shortcutReset: (state, { payload: id }) => {
      delete state.overrides[id];
    },
    keymapReset: (state) => {
      state.overrides = {};
    },
    focusPreferenceChanged: (state, { payload }) => {
      state.focus = { ...state.focus, ...payload };
    },
  },
  extraReducers: (builder) =>
    builder.addCase(userPrefsLoaded, (_, { payload }) => {
      const saved = payload.preferences?.keymap;
      return { ...initialState, ...saved, focus: { ...DEFAULT_FOCUS, ...saved?.focus } };
    }),
});

export const { keymapPresetChanged, shortcutRemapped, shortcutReset, keymapReset, focusPreferenceChanged } = keymapSlice.actions;

const selectKeymapState = (state) => state.preferences.keymap;

export const selectKeymapPreset = (state) => selectKeymapState(state).preset;

export const selectKeymapOverrides = (state) => selectKeymapState(state).overrides;

export const selectFocusPreferences = (state) => selectKeymapState(state).focus;

export const selectKeymap = createSelector([selectKeymapPreset, selectKeymapOverrides], (preset, overrides) => ({
  ...PRESET_BINDINGS[preset],
  ...overrides,
}));

export const selectPresetKeymap = createSelector([selectKeymapPreset], (preset) => PRESET_BINDINGS[preset]);

export default keymapSlice.reducer;
