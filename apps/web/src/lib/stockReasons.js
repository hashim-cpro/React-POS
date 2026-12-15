export const STOCK_REASON_VALUES = {
  Received: "received",
  "Count correction": "correction",
  Damaged: "damaged",
  Expired: "expired",
  "Returned by customer": "customer_return",
  "Returned to supplier": "supplier_return",
  Other: "other",
};

export const STOCK_REASONS = Object.keys(STOCK_REASON_VALUES);

export const STOCK_REASON_LABELS = {
  ...Object.fromEntries(Object.entries(STOCK_REASON_VALUES).map(([label, value]) => [value, label])),
  opening: "Opening stock",
  loss: "Lost",
  found: "Found",
};

export const ADJUST_MODES = [
  { value: "add", label: "Add" },
  { value: "remove", label: "Remove" },
  { value: "set", label: "Set count" },
];

export const stockDelta = (mode, quantity, current) => {
  if (mode === "add") return quantity;
  if (mode === "remove") return -quantity;
  return quantity - current;
};
