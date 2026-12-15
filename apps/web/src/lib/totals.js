const isEmptyValue = (value) => value === null || value === undefined || value === "" || (Array.isArray(value) && !value.length);

const numbers = (values) => values.filter((value) => !isEmptyValue(value)).map(Number).filter((value) => !Number.isNaN(value));

const median = (values) => {
  const sorted = numbers(values).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

const sum = (values) => numbers(values).reduce((total, value) => total + value, 0);

const average = (values) => {
  const list = numbers(values);
  return list.length ? sum(list) / list.length : null;
};

const extreme = (pick) => (values) => {
  const list = numbers(values);
  return list.length ? pick(...list) : null;
};

export const TOTAL_KINDS = [
  { id: "none", label: "None", numeric: false, compute: () => null },
  { id: "sum", label: "Sum", numeric: true, compute: sum, suffix: "" },
  { id: "average", label: "Average", numeric: true, compute: average, suffix: " avg" },
  { id: "median", label: "Median", numeric: true, compute: median, suffix: " med" },
  { id: "min", label: "Min", numeric: true, compute: extreme(Math.min), suffix: " min" },
  { id: "max", label: "Max", numeric: true, compute: extreme(Math.max), suffix: " max" },
  { id: "count", label: "Count", numeric: false, compute: (values) => values.filter((value) => !isEmptyValue(value)).length, suffix: " filled" },
  { id: "empty", label: "Empty", numeric: false, compute: (values) => values.filter(isEmptyValue).length, suffix: " empty" },
];

export const totalKind = (id) => TOTAL_KINDS.find((kind) => kind.id === id) ?? TOTAL_KINDS[0];

export const computeTotal = (id, values) => totalKind(id).compute(values);

export { isEmptyValue };
