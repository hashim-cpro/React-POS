import { isEmptyValue } from "../../lib/totals";
import { CUSTOM_FIELDS_TABLE } from "./fieldRows";
import { reconcileRows } from "../records";

export const CUSTOM_VALUES_TABLE = "custom_field_values";
export const CUSTOM_VALUE_TABLES = [CUSTOM_FIELDS_TABLE, CUSTOM_VALUES_TABLE];

const EMPTY_VALUE = { textValue: null, numberValue: null, dateValue: null, boolValue: null, refValue: null };

const scale = (field) => 10 ** field.decimals;

const number = { encode: (value, field) => ({ numberValue: Math.round(Number(value) * scale(field)) }), decode: (row, field) => row.numberValue / scale(field) };
const text = { encode: (value) => ({ textValue: String(value) }), decode: (row) => row.textValue };

const CODECS = {
  text,
  select: text,
  link: text,
  tags: text,
  number,
  money: number,
  date: { encode: (value) => ({ dateValue: value }), decode: (row) => row.dateValue },
  checkbox: { encode: (value) => ({ boolValue: Boolean(value) }), decode: (row) => row.boolValue },
};

const loadFields = async (engine) => new Map((await engine.rows(CUSTOM_FIELDS_TABLE, { includeDeleted: true })).map((field) => [field.id, field]));

export const readCustomValues = async (engine) => {
  const [fields, values] = await Promise.all([loadFields(engine), engine.rows(CUSTOM_VALUES_TABLE, { orderBy: [["position", "asc"]] })]);
  const byRow = {};
  values.forEach((row) => {
    const field = fields.get(row.fieldId);
    const codec = field && CODECS[field.type];
    if (!codec) return;
    const custom = (byRow[row.rowId] ??= {});
    const value = codec.decode(row, field);
    custom[row.fieldId] = field.type === "tags" ? [...(custom[row.fieldId] ?? []), value] : value;
  });
  return byRow;
};

export const saveCustomValues = async (engine, rowId, custom) => {
  const [fields, existing] = await Promise.all([loadFields(engine), engine.rows(CUSTOM_VALUES_TABLE, { where: { rowId } })]);
  const desired = Object.entries(custom ?? {}).flatMap(([fieldId, value]) => {
    const field = fields.get(fieldId);
    const codec = field && CODECS[field.type];
    if (!codec || isEmptyValue(value)) return [];
    return [value].flat().map((entry, position) => ({ fieldId, rowId, ...EMPTY_VALUE, position, ...codec.encode(entry, field) }));
  });
  return reconcileRows(engine, CUSTOM_VALUES_TABLE, existing, desired, (row) => row.fieldId);
};
