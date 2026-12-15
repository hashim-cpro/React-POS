export const STOCK_REASONS = ["Received", "Count correction", "Damaged", "Expired", "Returned by customer", "Returned to supplier", "Other"];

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
