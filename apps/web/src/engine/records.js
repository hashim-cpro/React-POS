const matches = (current, next) => Object.keys(next).every((key) => (current[key] ?? null) === (next[key] ?? null));

const updateIfChanged = (engine, table, current, next) => (matches(current, next) ? current : engine.update(table, current.id, next));

export const upsertRow = async (engine, table, row) => {
  const current = await engine.get(table, row.id);
  return current ? updateIfChanged(engine, table, current, { deletedAt: null, ...row }) : engine.insert(table, row);
};

const occurrenceKeys = (rows, keyOf) => {
  const seen = new Map();
  return rows.map((row) => {
    const key = keyOf(row);
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    return `${key}#${count}`;
  });
};

export const reconcileRows = async (engine, table, existing, desired, keyOf) => {
  const existingKeys = occurrenceKeys(existing, keyOf);
  const unmatched = new Map(existing.map((row, index) => [existingKeys[index], row]));
  const saved = [];
  for (const [index, key] of occurrenceKeys(desired, keyOf).entries()) {
    const current = unmatched.get(key);
    unmatched.delete(key);
    saved.push(await (current ? updateIfChanged(engine, table, current, desired[index]) : engine.insert(table, desired[index])));
  }
  for (const row of unmatched.values()) await engine.remove(table, row.id);
  return saved;
};

export const removeRow = async (engine, table, id) => {
  const current = await engine.get(table, id);
  if (current && !current.deletedAt) await engine.remove(table, id);
};
