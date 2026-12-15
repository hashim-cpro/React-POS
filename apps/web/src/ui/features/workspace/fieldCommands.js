import { engineCommand } from "./engineCommand";
import { CUSTOM_FIELDS_TABLE, CUSTOM_FIELD_OPTIONS_TABLE, FIELD_NAMES_TABLE, fieldToRow } from "./fieldRows";
import { reconcileRows, upsertRow } from "../../../engine";

const saveField = async (engine, field, position) => {
  await upsertRow(engine, CUSTOM_FIELDS_TABLE, fieldToRow(field, position));
  const existing = await engine.rows(CUSTOM_FIELD_OPTIONS_TABLE, { where: { fieldId: field.id } });
  const desired = (field.options ?? []).map((label, index) => ({ fieldId: field.id, label, position: index }));
  await reconcileRows(engine, CUSTOM_FIELD_OPTIONS_TABLE, existing, desired, (row) => row.label);
};

const saveFields = async (engine, before, after) => {
  const previous = before.fields;
  const { custom, names } = after.fields;
  for (const [position, id] of Object.keys(custom).entries()) {
    if (custom[id] !== previous.custom[id]) await saveField(engine, custom[id], position);
  }
  for (const [fieldKey, name] of Object.entries(names)) {
    if (previous.names[fieldKey] !== name) await upsertRow(engine, FIELD_NAMES_TABLE, { id: fieldKey, fieldKey, name });
  }
};

export const changeFields = engineCommand(saveFields);
