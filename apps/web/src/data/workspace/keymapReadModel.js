import { keymapLoaded } from "../../features/settings/keymapSlice";
import { staffIdFor } from "../device";
import { defineReadModel } from "../readModels";
import { PREFERENCES_TABLE, loadPreferences } from "./preferencesRow";
import { SHORTCUT_OVERRIDES_TABLE, focusFrom } from "./keymapRows";

export const keymapReadModel = defineReadModel({
  name: "keymap",
  tables: [PREFERENCES_TABLE, SHORTCUT_OVERRIDES_TABLE],
  load: async (engine, state) => {
    const staffId = staffIdFor(state.auth.user);
    const [preferences, overrides] = await Promise.all([loadPreferences(engine, staffId), engine.rows(SHORTCUT_OVERRIDES_TABLE, { where: { staffId } })]);
    return {
      ...(preferences && { preset: preferences.keymapPreset, focus: focusFrom(preferences) }),
      overrides: Object.fromEntries(overrides.map((row) => [row.shortcutId, row.combo ?? ""])),
    };
  },
  loaded: keymapLoaded,
});
