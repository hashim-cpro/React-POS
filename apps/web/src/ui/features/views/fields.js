import { compileFormula, evaluateFormula } from "../../../lib/formula";
import { formatAmount, formatDay, toDateInput } from "../../../lib/format";
import { isEmptyValue } from "../../../lib/totals";
import { chartColors } from "../../theme/tokens";
import { fieldFormat, isSearchableField } from "./fieldTypes";

export const formulaSource = (formula, fieldsById) =>
  (formula ?? []).map((token) => (token.type === "field" ? fieldsById[token.id]?.name ?? "?" : token.text)).join(" ");

export const toStoredFormula = (tokens) =>
  tokens.map((token) => (token.type === "field" ? { type: "field", id: token.id } : { type: token.type, text: token.text }));

export const resolveFields = (list, customFields, names) => {
  const builtIn = list.fields.map((field) => ({ ...field, page: list.page, name: names[field.id] ?? field.name, builtIn: true }));
  const custom = customFields.filter((field) => field.page === list.page && !field.deletedAt).map((field) => ({ ...field, custom: true }));
  const fields = [...builtIn, ...custom];
  const byId = Object.fromEntries(fields.map((field) => [field.id, field]));
  return fields.map((field) =>
    field.type === "formula"
      ? { ...field, compiled: compileFormula(formulaSource(field.formula, byId), fields.filter((other) => other.id !== field.id)) }
      : field
  );
};

const MAX_DEPTH = 6;

export const createValueReader = (fields, context) => {
  const byId = Object.fromEntries(fields.map((field) => [field.id, field]));
  const cache = new WeakMap();
  const read = (row, fieldId, depth = 0) => {
    const field = byId[fieldId];
    if (!field || depth > MAX_DEPTH) return null;
    let values = cache.get(row);
    if (!values) {
      values = new Map();
      cache.set(row, values);
    }
    if (values.has(fieldId)) return values.get(fieldId);
    let value;
    if (field.get) value = field.get(row, context);
    else if (field.type === "formula") value = evaluateFormula(field.compiled, (id) => read(row, id, depth + 1));
    else value = row.custom?.[fieldId] ?? null;
    values.set(fieldId, value);
    return value;
  };
  return read;
};

const formatNumber = (value, decimals = 2) => Number(value).toLocaleString("en-US", { maximumFractionDigits: decimals });

const FORMATTERS = {
  money: (value) => formatAmount(Number(value)),
  percent: (value) => `${Math.round(Number(value))}%`,
  number: (value, field) => formatNumber(value, field.decimals),
  date: (value) => formatDay(value),
  checkbox: (value) => (value ? "Yes" : "No"),
  tags: (value) => [value].flat().join(", "),
};

export const formatFieldValue = (field, value) => {
  if (isEmptyValue(value)) return "";
  const format = field.formatValue ?? FORMATTERS[fieldFormat(field)];
  return format ? format(value, field) : String(value);
};

export const formatFilterKey = (field, key) => (key === "" ? "Empty" : formatFieldValue(field, field.type === "checkbox" ? key === "true" : key));

export const rowSearchText = (fields, read) => (row) =>
  fields
    .filter(isSearchableField)
    .map((field) => formatFieldValue(field, read(row, field.id)))
    .join(" ");

export const bucketValue = (field, value) => {
  if (field?.bucket) return field.bucket(value);
  if (field?.type === "date" && !isEmptyValue(value)) return toDateInput(value);
  return value;
};

export const swatchColor = (key, keys) => chartColors[Math.max(0, keys.indexOf(key)) % chartColors.length];
