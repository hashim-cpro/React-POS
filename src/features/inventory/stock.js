const DEFAULT_MIN_STOCK = 5;

export const STOCK_STATUSES = {
  inStock: { label: "In Stock", tone: "success" },
  lowStock: { label: "Low Stock", tone: "warning" },
  outOfStock: { label: "Out of Stock", tone: "error" },
};

export const minStockLevel = (product) => product.minStockLevel || DEFAULT_MIN_STOCK;

export const stockStatus = (product) => {
  if (product.quantity <= 0) return "outOfStock";
  return product.quantity <= minStockLevel(product) ? "lowStock" : "inStock";
};

export const needsRestock = (product) => stockStatus(product) !== "inStock";
