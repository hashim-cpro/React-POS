export const toNumber = (value) => Number(value) || 0;

export const normalizeLines = (lines) =>
  lines.map((line) => ({ ...line, quantity: toNumber(line.quantity), cost: toNumber(line.cost), sellPrice: toNumber(line.sellPrice) }));
