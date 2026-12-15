export const queryWords = (query) => query.trim().toLowerCase().split(/\s+/).filter(Boolean);

const recordText = (record, fields) => fields.map((field) => String(record[field] ?? "")).join(" ").toLowerCase();

export default function searchRecords(records, query, fields) {
  const words = queryWords(query);
  if (!words.length) return records;
  return records.filter((record) => {
    const text = recordText(record, fields);
    return words.every((word) => text.includes(word));
  });
}

const escapePattern = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const splitMatches = (text, query) => {
  const words = queryWords(query);
  if (!words.length) return [{ text, match: false }];
  const pattern = new RegExp(`(${words.map(escapePattern).join("|")})`, "gi");
  return text
    .split(pattern)
    .filter(Boolean)
    .map((part) => ({ text: part, match: words.includes(part.toLowerCase()) }));
};
