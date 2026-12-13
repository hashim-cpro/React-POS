export const syncedTables = {
  products: { slice: "inventory", field: "products" },
  stock_moves: { slice: "inventory", field: "moves" },
  sales: { slice: "sales", field: "sales" },
  parties: { slice: "sales", field: "parties" },
  drafts: { slice: "sales", field: "held" },
  purchases: { slice: "purchases", field: "bills" },
  expenses: { slice: "expenses", field: "expenses" },
};

export const tablesOfSlice = (slice) => Object.entries(syncedTables).filter(([, entry]) => entry.slice === slice);
