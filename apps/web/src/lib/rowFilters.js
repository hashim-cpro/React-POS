import { queryWords } from "./search";
import { isEmptyValue } from "./totals";

const COMPARISONS = {
  lt: (a, b) => a < b,
  lte: (a, b) => a <= b,
  eq: (a, b) => a === b,
  gte: (a, b) => a >= b,
  gt: (a, b) => a > b,
};

export const COMPARISON_SYMBOLS = { lt: "<", lte: "≤", eq: "=", gte: "≥", gt: ">" };

const listOf = (value) => (Array.isArray(value) ? value : [value]);

const valueKey = (value) => (isEmptyValue(value) ? "" : String(value));

export const filterValueKeys = (value) => (Array.isArray(value) ? (value.length ? value.map(valueKey) : [""]) : [valueKey(value)]);

const resolveOperand = (operand, valueOf) => (operand && typeof operand === "object" ? Number(valueOf(operand.field)) : Number(operand));

export const matchesFilter = (filter, valueOf) => {
  const value = valueOf(filter.field, filter.op);
  if (filter.op === "in") {
    const wanted = listOf(filter.value);
    return filterValueKeys(value).some((key) => wanted.includes(key));
  }
  if (filter.op === "between") {
    const { min, max } = filter.value ?? {};
    const number = Number(value);
    if (isEmptyValue(value) || Number.isNaN(number)) return false;
    return (min === undefined || min === "" || number >= Number(min)) && (max === undefined || max === "" || number <= Number(max));
  }
  if (filter.op === "empty") return isEmptyValue(value);
  const compare = COMPARISONS[filter.op];
  if (!compare || isEmptyValue(value)) return false;
  return compare(Number(value), resolveOperand(filter.value, valueOf));
};

export const isFilterSet = (filter) => {
  if (filter.op === "in") return listOf(filter.value).length > 0;
  if (filter.op === "between") return ["min", "max"].some((bound) => !isEmptyValue(filter.value?.[bound]));
  return true;
};

export const filterRows = (rows, filters, valueOfRow) => {
  const active = filters.filter(isFilterSet);
  if (!active.length) return rows;
  return rows.filter((row) => active.every((filter) => matchesFilter(filter, (fieldId, op) => valueOfRow(row, fieldId, op))));
};

export const searchRows = (rows, query, textOfRow) => {
  const words = queryWords(query ?? "");
  if (!words.length) return rows;
  return rows.filter((row) => {
    const text = textOfRow(row).toLowerCase();
    return words.every((word) => text.includes(word));
  });
};

export const countValues = (rows, valueOf) => {
  const counts = new Map();
  rows.forEach((row) => filterValueKeys(valueOf(row)).forEach((key) => counts.set(key, (counts.get(key) ?? 0) + 1)));
  return counts;
};
