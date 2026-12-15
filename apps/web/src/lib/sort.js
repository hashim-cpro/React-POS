const compareValues = (a, b) =>
  typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true });

export default function sortRecords(records, { key, direction }) {
  const sign = direction === "desc" ? -1 : 1;
  return [...records].sort((a, b) => sign * compareValues(a[key], b[key]));
}
