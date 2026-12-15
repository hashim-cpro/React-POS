const isNewer = (incoming, existing) => !existing || String(incoming.$updatedAt ?? "") >= String(existing.$updatedAt ?? "");

export const createReplica = () => {
  const tables = new Map();
  const received = new Map();
  const tombstones = new Map();
  const loaded = new Set();

  const rowsOf = (table) => {
    if (!tables.has(table)) tables.set(table, new Map());
    return tables.get(table);
  };

  const keyOf = (table, id) => `${table}/${id}`;

  const upsert = (table, row, at) => {
    const key = keyOf(table, row.$id);
    if (tombstones.has(key)) return false;
    const rows = rowsOf(table);
    const existing = rows.get(row.$id);
    if (existing === row || !isNewer(row, existing)) return false;
    rows.set(row.$id, row);
    received.set(key, at);
    return true;
  };

  const remove = (table, id, at) => {
    const key = keyOf(table, id);
    tombstones.set(key, at);
    received.delete(key);
    return rowsOf(table).delete(id);
  };

  const replace = (table, rows, startedAt) => {
    const previous = rowsOf(table);
    const next = new Map();
    rows.forEach((row) => {
      const key = keyOf(table, row.$id);
      if ((tombstones.get(key) ?? -Infinity) >= startedAt) return;
      tombstones.delete(key);
      const existing = previous.get(row.$id);
      next.set(row.$id, existing && !isNewer(row, existing) ? existing : row);
    });
    previous.forEach((row, id) => {
      if (!next.has(id) && (received.get(keyOf(table, id)) ?? -Infinity) >= startedAt) next.set(id, row);
    });
    tables.set(table, next);
    loaded.add(table);
  };

  return {
    upsert,
    remove,
    replace,
    get: (table, id) => rowsOf(table).get(id),
    rows: (table) => rowsOf(table),
    isLoaded: (table) => loaded.has(table),
  };
};
