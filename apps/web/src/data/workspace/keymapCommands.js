import { selectFocusPreferences, selectKeymapOverrides, selectKeymapPreset } from "../../features/settings/keymapSlice";
import { staffIdFor } from "../device";
import { engineCommand } from "./engineCommand";
import { SHORTCUT_OVERRIDES_TABLE, focusFrom } from "./keymapRows";
import { savePreferences } from "./preferencesRow";
import { reconcileRows } from "../records";

const saveKeymap = async (engine, _, state) => {
  const staffId = staffIdFor(state.auth.user);
  await savePreferences(engine, staffId, { keymapPreset: selectKeymapPreset(state), ...focusFrom(selectFocusPreferences(state)) });
  const existing = await engine.rows(SHORTCUT_OVERRIDES_TABLE, { where: { staffId } });
  const desired = Object.entries(selectKeymapOverrides(state)).map(([shortcutId, combo]) => ({ staffId, shortcutId, combo: combo || null }));
  await reconcileRows(engine, SHORTCUT_OVERRIDES_TABLE, existing, desired, (row) => row.shortcutId);
};

export const changeKeymap = engineCommand(saveKeymap);
