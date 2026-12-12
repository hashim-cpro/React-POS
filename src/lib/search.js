export default function searchRecords(records, query, fields) {
  const needle = query.trim().toLowerCase();
  if (!needle) return records;
  return records.filter((record) =>
    fields.some((field) => String(record[field] ?? "").toLowerCase().includes(needle))
  );
}
