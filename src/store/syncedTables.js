export const syncedTables = {
  products: { slice: "inventory", field: "products" },
  stock_moves: { slice: "inventory", field: "moves" },
  sales: { slice: "sales", field: "sales" },
  parties: { slice: "sales", field: "parties" },
  drafts: { slice: "sales", field: "held" },
  purchases: { slice: "purchases", field: "bills" },
  expenses: { slice: "expenses", field: "expenses" },
};

export const syncedTableIds = Object.keys(syncedTables);

export const tablesOfSlice = (slice) => Object.entries(syncedTables).filter(([, entry]) => entry.slice === slice);

export const selectTableRecords = (state, tableId) => {
  const { slice, field } = syncedTables[tableId];
  return state[slice][field] ?? [];
};

export const findTableRecord = (state, tableId, id) => selectTableRecords(state, tableId).find((record) => record.id === id);
