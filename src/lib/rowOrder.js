import { isEmptyValue } from "./totals";

const compareValues = (a, b) => {
  if (isEmptyValue(a) && isEmptyValue(b)) return 0;
  if (isEmptyValue(a)) return 1;
  if (isEmptyValue(b)) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" || typeof b === "boolean") return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
};

export const sortRows = (rows, sort, valueOfRow) => {
  if (!sort?.length) return rows;
  return [...rows].sort((left, right) => {
    for (const { field, dir } of sort) {
      const a = valueOfRow(left, field);
      const b = valueOfRow(right, field);
      const difference = compareValues(a, b);
      if (!difference) continue;
      const emptyInvolved = isEmptyValue(a) || isEmptyValue(b);
      return emptyInvolved || dir !== "desc" ? difference : -difference;
    }
    return 0;
  });
};

export const groupRows = (rows, keyOfRow) => {
  const groups = new Map();
  rows.forEach((row) => {
    const key = keyOfRow(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });
  return [...groups.entries()].map(([key, groupRowsList]) => ({ key, rows: groupRowsList }));
};
