const COMMANDS = [
  ["percent", /^(\d+(?:\.\d+)?)%$/],
  ["amount", /^-(\d+(?:\.\d+)?)$/],
  ["price", /^=(\d+(?:\.\d+)?)$/],
];
const QUANTITY = /^(\d+(?:\.\d+)?)\*\s*(.*)$/;

export default function parseEntry(input) {
  const text = input.trim();
  for (const [command, pattern] of COMMANDS) {
    const match = text.match(pattern);
    if (match) return { command, value: Number(match[1]), quantity: 1, text: "" };
  }
  const quantity = text.match(QUANTITY);
  return quantity ? { quantity: Number(quantity[1]) || 1, text: quantity[2] } : { quantity: 1, text };
}
