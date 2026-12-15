import { fieldsLoaded } from "../../features/views/fieldsSlice";
import { defineReadModel } from "../readModels";
import { CUSTOM_FIELDS_TABLE, CUSTOM_FIELD_OPTIONS_TABLE, FIELD_NAMES_TABLE, rowToField } from "./fieldRows";

const BY_POSITION = [["position", "asc"]];

export const fieldsReadModel = defineReadModel({
  name: "fields",
  tables: [CUSTOM_FIELDS_TABLE, CUSTOM_FIELD_OPTIONS_TABLE, FIELD_NAMES_TABLE],
  load: async (engine) => {
    const [fields, options, names] = await Promise.all([
      engine.rows(CUSTOM_FIELDS_TABLE, { includeDeleted: true, orderBy: [...BY_POSITION, ["createdAt", "asc"]] }),
      engine.rows(CUSTOM_FIELD_OPTIONS_TABLE, { orderBy: BY_POSITION }),
      engine.rows(FIELD_NAMES_TABLE),
    ]);
    const labelsOf = (fieldId) => options.filter((option) => option.fieldId === fieldId).map((option) => option.label);
    return {
      custom: Object.fromEntries(fields.map((row) => [row.id, rowToField(row, labelsOf(row.id))])),
      names: Object.fromEntries(names.map((row) => [row.fieldKey, row.name])),
    };
  },
  loaded: fieldsLoaded,
});
