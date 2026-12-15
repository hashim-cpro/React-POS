import { toPaisa, toRupees } from "../money";

export const itemToProduct = (item, { categoryName, onHand }) => ({
  id: item.id,
  name: item.name,
  sku: item.sku ?? "",
  barcode: item.barcode ?? "",
  retailPrice: toRupees(item.salePrice),
  wholesalePrice: toRupees(item.wholesalePrice ?? item.salePrice),
  minWholesaleQty: item.wholesaleMinimumQuantity ?? 0,
  purchaseRate: toRupees(item.purchasePrice),
  quantity: onHand,
  minStockLevel: item.reorderLevel ?? 0,
  category: categoryName ?? "",
  location: item.shelf ?? "",
  description: item.note ?? "",
  createdAt: item.createdAt,
  updatedAt: item.updatedAt,
});

const PRODUCT_COLUMNS = {
  name: (value) => ({ name: value }),
  sku: (value) => ({ sku: value || null }),
  barcode: (value) => ({ barcode: value || null }),
  retailPrice: (value) => ({ salePrice: toPaisa(value) }),
  wholesalePrice: (value) => ({ wholesalePrice: toPaisa(value) }),
  minWholesaleQty: (value) => ({ wholesaleMinimumQuantity: Math.round(Number(value) || 0) }),
  purchaseRate: (value) => ({ purchasePrice: toPaisa(value) }),
  minStockLevel: (value) => ({ reorderLevel: Math.round(Number(value) || 0) }),
  location: (value) => ({ shelf: value || null }),
  description: (value) => ({ note: value || null }),
};

export const productToItemPatch = (product) =>
  Object.assign({}, ...Object.entries(product).filter(([key]) => PRODUCT_COLUMNS[key]).map(([key, value]) => PRODUCT_COLUMNS[key](value)));
