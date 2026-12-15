import { upsertRow } from "../../../engine";

export const PREFERENCES_TABLE = "user_preferences";

export const loadPreferences = (engine, staffId) => engine.get(PREFERENCES_TABLE, staffId).then((row) => (row && !row.deletedAt ? row : null));

export const savePreferences = (engine, staffId, patch) => upsertRow(engine, PREFERENCES_TABLE, { id: staffId, staffId, ...patch });
