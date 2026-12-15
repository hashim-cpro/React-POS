const amount = (value) => Number(value) || 0;

const listOf = (value) => (Array.isArray(value) ? value : []);

const delta = (table, rowId, column, value) => (rowId && value ? [{ table, rowId, column, delta: value }] : []);

const saleItemProduct = (item) => item.productId ?? item.id;

const saleDeltas = (sale, sign) => [
  ...listOf(sale.items).flatMap((item) => delta("products", saleItemProduct(item), "quantity", -sign * amount(item.quantity))),
  ...delta("parties", sale.partyId, "balance", sign * amount(sale.balanceDelta)),
];

const purchaseDeltas = (purchase, sign) =>
  listOf(purchase.lines).flatMap((line) => delta("products", line.productId, "quantity", sign * amount(line.quantity)));

const moveDeltas = (move, sign) => delta("products", move.productId, "quantity", sign * amount(move.delta));

const DELTAS = { sales: saleDeltas, purchases: purchaseDeltas, stock_moves: moveDeltas };

export const EFFECT_TABLES = Object.keys(DELTAS);

const combine = (deltas) => {
  const byTarget = new Map();
  deltas.forEach((entry) => {
    const key = `${entry.table}/${entry.rowId}/${entry.column}`;
    const existing = byTarget.get(key);
    byTarget.set(key, existing ? { ...existing, delta: existing.delta + entry.delta } : entry);
  });
  return [...byTarget.values()].filter((entry) => entry.delta);
};

export const recordEffects = (tableId, record, sign) => ({ deltas: combine(DELTAS[tableId]?.(record, sign) ?? []), patches: [] });

export const NO_EFFECTS = { deltas: [], patches: [] };

export const hasEffects = (effects) => Boolean(effects && (effects.deltas.length || effects.patches.length));

export const effectTargets = (effects) => [
  ...new Map([...effects.deltas, ...effects.patches].map((entry) => [`${entry.table}/${entry.rowId}`, { table: entry.table, rowId: entry.rowId }])).values(),
];

const round = (value) => Math.round(value * 1e6) / 1e6;

export const applyEffects = (record, entries) =>
  entries.reduce((current, entry) => {
    if (entry.changes) return { ...current, ...entry.changes };
    return { ...current, [entry.column]: round(amount(current[entry.column]) + entry.delta) };
  }, record);
