const DEFAULT_MIN_STOCK = 5;

export const STOCK_STATUSES = {
  inStock: { label: "In stock", tone: "success" },
  lowStock: { label: "Low stock", tone: "warning" },
  outOfStock: { label: "Out of stock", tone: "danger" },
};

export const minStockLevel = (product) => product.minStockLevel || DEFAULT_MIN_STOCK;

export const stockStatus = (product) => {
  if (product.quantity <= 0) return "outOfStock";
  return product.quantity <= minStockLevel(product) ? "lowStock" : "inStock";
};

export const needsRestock = (product) => stockStatus(product) !== "inStock";
