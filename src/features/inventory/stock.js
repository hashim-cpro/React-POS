const DEFAULT_MIN_STOCK = 5;

export const STOCK_STATUSES = {
  in: { label: "In Stock", tone: "success" },
  low: { label: "Low Stock", tone: "warning" },
  out: { label: "Out of Stock", tone: "danger" },
};

export const minStockLevel = (product) => product.minStockLevel || DEFAULT_MIN_STOCK;

export const stockStatus = (product) => {
  if (product.quantity <= 0) return "out";
  return product.quantity <= minStockLevel(product) ? "low" : "in";
};

export const needsRestock = (product) => stockStatus(product) !== "in";
